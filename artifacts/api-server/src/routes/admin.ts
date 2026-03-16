import { Router, Request, Response, NextFunction } from "express";
import { db } from "@workspace/db";
import { productsTable, ordersTable, orderItemsTable, addressesTable, categoriesTable, adminsTable, settingsTable, bannersTable, couponsTable } from "@workspace/db/schema";
import { eq, sql, desc, asc, and, gte, lte, ilike } from "drizzle-orm";
import bcryptjs from "bcryptjs";
import jwt from "jsonwebtoken";
import multer from "multer";
import { parse } from "csv-parse/sync";

interface AdminRequest extends Request {
  adminId?: number;
  adminUsername?: string;
}

interface JwtPayload {
  adminId: number;
  username: string;
}

const router = Router();
if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET environment variable is required");
}
const JWT_SECRET = process.env.JWT_SECRET;
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

// ── Live Visitor Tracking ───────────────────────────────────────────
interface VisitorSession {
  sessionId: string;
  page: string;
  pageName: string;
  state: string;
  lastSeen: number;
}
const liveVisitors = new Map<string, VisitorSession>();
const SESSION_TTL = 65000;
setInterval(() => {
  const now = Date.now();
  for (const [id, s] of liveVisitors) { if (now - s.lastSeen > SESSION_TTL) liveVisitors.delete(id); }
}, 30000);

function resolvePageName(page: string): string {
  const map: Record<string, string> = {
    "/": "🏠 Home", "/products": "🛍️ All Products", "/cart": "🛒 Cart",
    "/checkout/address": "📍 Checkout – Address", "/checkout/payment": "💳 Checkout – Payment",
    "/orders": "📦 My Orders", "/wishlist": "❤️ Wishlist",
    "/about": "ℹ️ About", "/contact": "📞 Contact", "/search": "🔍 Search",
  };
  if (map[page]) return map[page];
  if (page.startsWith("/product/")) return "🥜 Product Detail";
  if (page.startsWith("/orders/")) return "📋 Order Detail";
  if (page.startsWith("/category/")) return "📂 Category";
  return page;
}

router.post("/heartbeat", (req: Request, res: Response) => {
  const { sessionId, page, state } = req.body as { sessionId?: string; page?: string; state?: string };
  if (!sessionId || !page) { res.status(400).json({ error: "Missing fields" }); return; }
  liveVisitors.set(sessionId, { sessionId, page, pageName: resolvePageName(page), state: state || "Unknown", lastSeen: Date.now() });
  res.json({ ok: true });
});

router.get("/live-visitors", authenticateAdmin, (_req: AdminRequest, res: Response) => {
  const now = Date.now();
  const active = Array.from(liveVisitors.values()).filter(v => now - v.lastSeen < SESSION_TTL);
  const pageMap = new Map<string, number>();
  const stateMap = new Map<string, number>();
  for (const v of active) {
    pageMap.set(v.pageName, (pageMap.get(v.pageName) || 0) + 1);
    if (v.state && v.state !== "Unknown") stateMap.set(v.state, (stateMap.get(v.state) || 0) + 1);
  }
  const pages = Array.from(pageMap.entries()).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);
  const states = Array.from(stateMap.entries()).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);
  res.json({ total: active.length, pages, states, updatedAt: now });
});

function authenticateAdmin(req: AdminRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  try {
    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload;
    req.adminId = decoded.adminId;
    req.adminUsername = decoded.username;
    next();
  } catch {
    res.status(401).json({ error: "Invalid token" });
  }
}

router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;
    const admins = await db.select().from(adminsTable).where(eq(adminsTable.username, username));
    if (!admins.length) { res.status(401).json({ error: "Invalid credentials" }); return; }
    const admin = admins[0];
    const valid = await bcryptjs.compare(password, admin.passwordHash);
    if (!valid) { res.status(401).json({ error: "Invalid credentials" }); return; }
    const token = jwt.sign({ adminId: admin.id, username: admin.username }, JWT_SECRET, { expiresIn: "24h" });
    res.json({ token, admin: { id: admin.id, username: admin.username, email: admin.email } });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/csv-template", (_req, res) => {
  const csv = "name,price,originalPrice,stock,sku,category,description,imageUrl,featured,bestseller,tags,discountPercent\n" +
    "Sample Product,299,599,100,SAM-001,Almonds & Cashews,A sample product description,https://example.com/image.jpg,false,false,sample tag,50\n";
  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", "attachment; filename=product-import-template.csv");
  res.send(csv);
});

router.use(authenticateAdmin);

router.get("/verify", (req: Request, res: Response) => {
  res.json({ valid: true, username: (req as AdminRequest).adminUsername });
});

async function buildOrderResponse(order: typeof ordersTable.$inferSelect) {
  const items = await db.select().from(orderItemsTable).where(eq(orderItemsTable.orderId, order.id));
  let shippingAddress = null;
  if (order.addressId) {
    const addrs = await db.select().from(addressesTable).where(eq(addressesTable.id, order.addressId));
    if (addrs.length) shippingAddress = addrs[0];
  }
  return {
    ...order,
    subtotal: Number(order.subtotal),
    shippingCost: Number(order.shippingCost),
    total: Number(order.total),
    items: items.map(item => ({
      ...item,
      price: Number(item.price),
      subtotal: Number(item.subtotal),
    })),
    shippingAddress,
    createdAt: order.createdAt?.toISOString?.() || order.createdAt,
  };
}

router.get("/products", async (_req, res) => {
  try {
    const products = await db
      .select({
        id: productsTable.id,
        name: productsTable.name,
        slug: productsTable.slug,
        description: productsTable.description,
        price: productsTable.price,
        originalPrice: productsTable.originalPrice,
        imageUrl: productsTable.imageUrl,
        images: productsTable.images,
        categoryId: productsTable.categoryId,
        categoryName: categoriesTable.name,
        stock: productsTable.stock,
        featured: productsTable.featured,
        bestseller: productsTable.bestseller,
        isActive: productsTable.isActive,
        rating: productsTable.rating,
        reviewCount: productsTable.reviewCount,
        sku: productsTable.sku,
        tags: productsTable.tags,
        specifications: productsTable.specifications,
        discountPercent: productsTable.discountPercent,
        sortOrder: productsTable.sortOrder,
        createdAt: productsTable.createdAt,
      })
      .from(productsTable)
      .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
      .orderBy(asc(productsTable.sortOrder), asc(productsTable.id));

    res.json({
      products: products.map(p => ({
        ...p,
        price: Number(p.price),
        originalPrice: p.originalPrice ? Number(p.originalPrice) : undefined,
        rating: p.rating ? Number(p.rating) : 0,
        images: p.images || (p.imageUrl ? [p.imageUrl] : []),
      })),
      total: products.length,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/products", async (req, res) => {
  try {
    const { name, description, price, originalPrice, imageUrl, images, categoryId, stock, featured, bestseller, isActive, sku, tags, specifications, discountPercent, slug, sortOrder } = req.body;
    const [product] = await db.insert(productsTable).values({
      name, slug: slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      description, price: price.toString(),
      originalPrice: originalPrice ? originalPrice.toString() : null,
      imageUrl, images: images || (imageUrl ? [imageUrl] : []),
      categoryId: categoryId || null, stock: stock || 0,
      featured: featured || false, bestseller: bestseller || false, isActive: isActive !== false,
      sku, tags, specifications, discountPercent, sortOrder: sortOrder ?? 0,
    }).returning();
    res.status(201).json({ ...product, price: Number(product.price), images: product.images || (product.imageUrl ? [product.imageUrl] : []) });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/products/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { name, description, price, originalPrice, imageUrl, images, categoryId, stock, featured, bestseller, isActive, sku, tags, specifications, discountPercent, slug, sortOrder } = req.body;
    const [product] = await db
      .update(productsTable)
      .set({
        name, slug: slug || name?.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        description, price: price?.toString(),
        originalPrice: originalPrice ? originalPrice.toString() : null,
        imageUrl, images, categoryId: categoryId || null, stock,
        featured: featured || false, bestseller: bestseller || false, isActive: isActive !== false,
        sku, tags, specifications, discountPercent, sortOrder: sortOrder ?? 0,
      })
      .where(eq(productsTable.id, id))
      .returning();
    if (!product) { res.status(404).json({ error: "Not found" }); return; }
    res.json({ ...product, price: Number(product.price), images: product.images || (product.imageUrl ? [product.imageUrl] : []) });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/products/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    await db.delete(productsTable).where(eq(productsTable.id, id));
    res.status(204).send();
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/categories", async (_req, res) => {
  try {
    const categories = await db.select().from(categoriesTable).orderBy(categoriesTable.name);
    res.json({ categories });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/categories", async (req, res) => {
  try {
    const { name, slug, description, imageUrl, isActive } = req.body;
    const [category] = await db.insert(categoriesTable).values({
      name, slug: slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      description, imageUrl, isActive: isActive !== false,
    }).returning();
    res.status(201).json(category);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/categories/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { name, slug, description, imageUrl, isActive } = req.body;
    const [category] = await db.update(categoriesTable)
      .set({ name, slug, description, imageUrl, isActive })
      .where(eq(categoriesTable.id, id))
      .returning();
    if (!category) { res.status(404).json({ error: "Not found" }); return; }
    res.json(category);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/categories/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    await db.delete(categoriesTable).where(eq(categoriesTable.id, id));
    res.status(204).send();
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/orders", async (_req, res) => {
  try {
    const orders = await db.select().from(ordersTable).orderBy(desc(ordersTable.createdAt));
    const result = await Promise.all(orders.map(buildOrderResponse));
    res.json({ orders: result });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/orders/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const orders = await db.select().from(ordersTable).where(eq(ordersTable.id, id));
    if (!orders.length) { res.status(404).json({ error: "Not found" }); return; }
    res.json(await buildOrderResponse(orders[0]));
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/orders/:id/status", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { status, paymentStatus } = req.body;
    const updates: Record<string, unknown> = { updatedAt: new Date() };
    if (status) updates.status = status;
    if (paymentStatus) updates.paymentStatus = paymentStatus;
    const [order] = await db.update(ordersTable).set(updates).where(eq(ordersTable.id, id)).returning();
    if (!order) { res.status(404).json({ error: "Not found" }); return; }
    res.json(await buildOrderResponse(order));
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/customers", async (_req, res) => {
  try {
    const customers = await db
      .select({
        sessionId: ordersTable.sessionId,
        orderCount: sql<number>`count(*)`,
        totalSpent: sql<number>`coalesce(sum(${ordersTable.total}), 0)`,
        lastOrder: sql<string>`max(${ordersTable.createdAt})`,
      })
      .from(ordersTable)
      .groupBy(ordersTable.sessionId);

    const result = await Promise.all(customers.map(async (c) => {
      const addrs = await db.select().from(addressesTable).where(eq(addressesTable.sessionId, c.sessionId)).limit(1);
      return {
        sessionId: c.sessionId,
        name: addrs[0]?.fullName || "Guest",
        phone: addrs[0]?.phone || "",
        city: addrs[0]?.city || "",
        orderCount: Number(c.orderCount),
        totalSpent: Number(c.totalSpent),
        lastOrder: c.lastOrder,
      };
    }));
    res.json({ customers: result });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/stats", async (_req, res) => {
  try {
    const [totalOrdersResult] = await db.select({ count: sql<number>`count(*)` }).from(ordersTable);
    const [totalRevenueResult] = await db.select({ sum: sql<number>`coalesce(sum(total), 0)` }).from(ordersTable);
    const [totalProductsResult] = await db.select({ count: sql<number>`count(*)` }).from(productsTable);
    const [pendingOrdersResult] = await db.select({ count: sql<number>`count(*)` }).from(ordersTable).where(eq(ordersTable.status, "pending"));
    const [deliveredOrdersResult] = await db.select({ count: sql<number>`count(*)` }).from(ordersTable).where(eq(ordersTable.status, "delivered"));
    const [cancelledOrdersResult] = await db.select({ count: sql<number>`count(*)` }).from(ordersTable).where(eq(ordersTable.status, "cancelled"));
    const [outOfStockResult] = await db.select({ count: sql<number>`count(*)` }).from(productsTable).where(eq(productsTable.stock, 0));
    const uniqueCustomers = await db.select({ count: sql<number>`count(distinct session_id)` }).from(ordersTable);

    const recentOrdersRaw = await db.select().from(ordersTable).orderBy(desc(ordersTable.createdAt)).limit(10);
    const recentOrders = await Promise.all(recentOrdersRaw.map(buildOrderResponse));

    res.json({
      totalOrders: Number(totalOrdersResult.count),
      totalRevenue: Number(totalRevenueResult.sum),
      totalProducts: Number(totalProductsResult.count),
      pendingOrders: Number(pendingOrdersResult.count),
      deliveredOrders: Number(deliveredOrdersResult.count),
      cancelledOrders: Number(cancelledOrdersResult.count),
      outOfStock: Number(outOfStockResult.count),
      totalCustomers: Number(uniqueCustomers[0].count),
      recentOrders,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/settings", async (_req, res) => {
  try {
    const settings = await db.select().from(settingsTable);
    const obj: Record<string, string> = {};
    settings.forEach(s => { obj[s.key] = s.value; });
    res.json({ settings: obj });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/settings", async (req, res) => {
  try {
    const updates = req.body;
    for (const [key, value] of Object.entries(updates)) {
      const existing = await db.select().from(settingsTable).where(eq(settingsTable.key, key));
      if (existing.length) {
        await db.update(settingsTable).set({ value: String(value), updatedAt: new Date() }).where(eq(settingsTable.key, key));
      } else {
        await db.insert(settingsTable).values({ key, value: String(value) });
      }
    }
    const settings = await db.select().from(settingsTable);
    const obj: Record<string, string> = {};
    settings.forEach(s => { obj[s.key] = s.value; });
    res.json({ settings: obj });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/banners", async (_req, res) => {
  try {
    const banners = await db.select().from(bannersTable).orderBy(asc(bannersTable.sortOrder));
    res.json({ banners });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/banners", async (req, res) => {
  try {
    const { title, subtitle, imageUrl, linkUrl, isActive, sortOrder } = req.body;
    const [banner] = await db.insert(bannersTable).values({
      title, subtitle, imageUrl, linkUrl, isActive: isActive !== false, sortOrder: sortOrder || 0,
    }).returning();
    res.status(201).json(banner);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/banners/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { title, subtitle, imageUrl, linkUrl, isActive, sortOrder } = req.body;
    const [banner] = await db.update(bannersTable)
      .set({ title, subtitle, imageUrl, linkUrl, isActive, sortOrder })
      .where(eq(bannersTable.id, id))
      .returning();
    if (!banner) { res.status(404).json({ error: "Not found" }); return; }
    res.json(banner);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/banners/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    await db.delete(bannersTable).where(eq(bannersTable.id, id));
    res.status(204).send();
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/coupons", async (_req, res) => {
  try {
    const coupons = await db.select().from(couponsTable).orderBy(desc(couponsTable.createdAt));
    res.json({ coupons });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/coupons", async (req, res) => {
  try {
    const { code, description, discountType, discountValue, minOrderAmount, maxDiscount, usageLimit, isActive, expiresAt } = req.body;
    const [coupon] = await db.insert(couponsTable).values({
      code, description, discountType: discountType || "percentage",
      discountValue: String(discountValue), minOrderAmount: minOrderAmount ? String(minOrderAmount) : null,
      maxDiscount: maxDiscount ? String(maxDiscount) : null,
      usageLimit: usageLimit || null, isActive: isActive !== false,
      expiresAt: expiresAt ? new Date(expiresAt) : null,
    }).returning();
    res.status(201).json(coupon);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/coupons/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { code, description, discountType, discountValue, minOrderAmount, maxDiscount, usageLimit, isActive, expiresAt } = req.body;
    const [coupon] = await db.update(couponsTable).set({
      code, description, discountType,
      discountValue: String(discountValue), minOrderAmount: minOrderAmount ? String(minOrderAmount) : null,
      maxDiscount: maxDiscount ? String(maxDiscount) : null,
      usageLimit: usageLimit || null, isActive,
      expiresAt: expiresAt ? new Date(expiresAt) : null,
    }).where(eq(couponsTable.id, id)).returning();
    if (!coupon) { res.status(404).json({ error: "Not found" }); return; }
    res.json(coupon);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/coupons/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    await db.delete(couponsTable).where(eq(couponsTable.id, id));
    res.status(204).send();
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/analytics", async (req, res) => {
  try {
    const { days = "30" } = req.query;
    const daysNum = Number(days);
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - daysNum);

    const mostSold = await db
      .select({
        productId: orderItemsTable.productId,
        productName: orderItemsTable.productName,
        productImage: orderItemsTable.productImage,
        unitsSold: sql<number>`sum(${orderItemsTable.quantity})`,
        revenue: sql<number>`sum(${orderItemsTable.subtotal})`,
      })
      .from(orderItemsTable)
      .innerJoin(ordersTable, eq(orderItemsTable.orderId, ordersTable.id))
      .where(gte(ordersTable.createdAt, startDate))
      .groupBy(orderItemsTable.productId, orderItemsTable.productName, orderItemsTable.productImage)
      .orderBy(sql`sum(${orderItemsTable.quantity}) DESC`)
      .limit(10);

    const revenueByDay = await db
      .select({
        date: sql<string>`to_char(${ordersTable.createdAt}, 'YYYY-MM-DD')`,
        revenue: sql<number>`sum(${ordersTable.total})`,
        orders: sql<number>`count(*)`,
      })
      .from(ordersTable)
      .where(gte(ordersTable.createdAt, startDate))
      .groupBy(sql`to_char(${ordersTable.createdAt}, 'YYYY-MM-DD')`)
      .orderBy(sql`to_char(${ordersTable.createdAt}, 'YYYY-MM-DD')`);

    const categoryRevenue = await db
      .select({
        categoryName: sql<string>`coalesce(${categoriesTable.name}, 'Uncategorized')`,
        revenue: sql<number>`sum(${orderItemsTable.subtotal})`,
      })
      .from(orderItemsTable)
      .innerJoin(ordersTable, eq(orderItemsTable.orderId, ordersTable.id))
      .innerJoin(productsTable, eq(orderItemsTable.productId, productsTable.id))
      .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
      .where(gte(ordersTable.createdAt, startDate))
      .groupBy(categoriesTable.name);

    const lowStock = await db
      .select({
        id: productsTable.id,
        name: productsTable.name,
        imageUrl: productsTable.imageUrl,
        stock: productsTable.stock,
        sku: productsTable.sku,
      })
      .from(productsTable)
      .where(lte(productsTable.stock, 10))
      .orderBy(asc(productsTable.stock))
      .limit(10);

    const mostSoldWithStock = await Promise.all(mostSold.map(async (item) => {
      const prods = await db.select({ stock: productsTable.stock }).from(productsTable).where(eq(productsTable.id, item.productId));
      return { ...item, unitsSold: Number(item.unitsSold), revenue: Number(item.revenue), stock: prods[0]?.stock || 0 };
    }));

    res.json({
      mostSold: mostSoldWithStock,
      revenueByDay: revenueByDay.map(r => ({ ...r, revenue: Number(r.revenue), orders: Number(r.orders) })),
      categoryRevenue: categoryRevenue.map(c => ({ ...c, revenue: Number(c.revenue) })),
      lowStock,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/csv-import", upload.single("file"), async (req: Request, res: Response) => {
  try {
    const multerReq = req as Request & { file?: Express.Multer.File };
    if (!multerReq.file) { res.status(400).json({ error: "No file uploaded" }); return; }

    const content = multerReq.file.buffer.toString("utf-8");
    const records = parse(content, { columns: true, skip_empty_lines: true, trim: true }) as Record<string, string>[];

    const results: Array<{ row: number; product: { id: number; name: string }; status: string }> = [];
    const errors: Array<{ row: number; error: string; data: Record<string, string> }> = [];

    for (let i = 0; i < records.length; i++) {
      const row = records[i];
      try {
        if (!row.name || !row.price) {
          errors.push({ row: i + 1, error: "Missing required fields (name, price)", data: row });
          continue;
        }

        if (row.sku) {
          const existing = await db.select().from(productsTable).where(eq(productsTable.sku, row.sku));
          if (existing.length) {
            errors.push({ row: i + 1, error: `Duplicate SKU: ${row.sku}`, data: row });
            continue;
          }
        }

        let categoryId = null;
        if (row.category) {
          const cats = await db.select().from(categoriesTable).where(ilike(categoriesTable.name, row.category));
          if (cats.length) categoryId = cats[0].id;
        }

        const [product] = await db.insert(productsTable).values({
          name: row.name,
          slug: row.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          description: row.description || null,
          price: row.price,
          originalPrice: row.originalPrice || row.original_price || null,
          imageUrl: row.imageUrl || row.image_url || null,
          categoryId,
          stock: parseInt(row.stock) || 0,
          featured: row.featured === "true" || row.featured === "1",
          bestseller: row.bestseller === "true" || row.bestseller === "1",
          sku: row.sku || null,
          tags: row.tags || null,
          discountPercent: parseInt(row.discountPercent || row.discount_percent) || null,
        }).returning();

        results.push({ row: i + 1, product: { id: product.id, name: product.name }, status: "success" });
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Unknown error";
        errors.push({ row: i + 1, error: msg, data: row });
      }
    }

    res.json({ total: records.length, imported: results.length, errors: errors.length, results, errorDetails: errors });
  } catch (error: unknown) {
    console.error(error);
    const msg = error instanceof Error ? error.message : "Unknown error";
    res.status(500).json({ error: "Failed to process CSV: " + msg });
  }
});

export default router;
