import { Router } from "express";
import { db } from "@workspace/db";
import { productsTable, ordersTable, orderItemsTable, addressesTable, categoriesTable } from "@workspace/db/schema";
import { eq, sql } from "drizzle-orm";

const router = Router();

async function buildOrderResponse(order: any) {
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
        description: productsTable.description,
        price: productsTable.price,
        originalPrice: productsTable.originalPrice,
        imageUrl: productsTable.imageUrl,
        categoryId: productsTable.categoryId,
        categoryName: categoriesTable.name,
        stock: productsTable.stock,
        featured: productsTable.featured,
        rating: productsTable.rating,
        reviewCount: productsTable.reviewCount,
        sku: productsTable.sku,
        createdAt: productsTable.createdAt,
      })
      .from(productsTable)
      .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
      .orderBy(productsTable.createdAt);

    res.json({
      products: products.map(p => ({
        ...p,
        price: Number(p.price),
        originalPrice: p.originalPrice ? Number(p.originalPrice) : undefined,
        rating: p.rating ? Number(p.rating) : 0,
        images: p.imageUrl ? [p.imageUrl] : [],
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
    const { name, description, price, originalPrice, imageUrl, categoryId, stock, featured, sku } = req.body;
    const [product] = await db.insert(productsTable).values({
      name,
      description,
      price: price.toString(),
      originalPrice: originalPrice ? originalPrice.toString() : null,
      imageUrl,
      categoryId: categoryId || null,
      stock,
      featured: featured || false,
      sku,
    }).returning();
    res.status(201).json({ ...product, price: Number(product.price), images: product.imageUrl ? [product.imageUrl] : [] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/products/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { name, description, price, originalPrice, imageUrl, categoryId, stock, featured, sku } = req.body;
    const [product] = await db
      .update(productsTable)
      .set({
        name,
        description,
        price: price.toString(),
        originalPrice: originalPrice ? originalPrice.toString() : null,
        imageUrl,
        categoryId: categoryId || null,
        stock,
        featured: featured || false,
        sku,
      })
      .where(eq(productsTable.id, id))
      .returning();
    if (!product) return res.status(404).json({ error: "Not found" });
    res.json({ ...product, price: Number(product.price), images: product.imageUrl ? [product.imageUrl] : [] });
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

router.get("/orders", async (_req, res) => {
  try {
    const orders = await db.select().from(ordersTable).orderBy(ordersTable.createdAt);
    const result = await Promise.all(orders.map(buildOrderResponse));
    res.json({ orders: result });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/orders/:id/status", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { status } = req.body;
    const [order] = await db.update(ordersTable).set({ status, updatedAt: new Date() }).where(eq(ordersTable.id, id)).returning();
    if (!order) return res.status(404).json({ error: "Not found" });
    res.json(await buildOrderResponse(order));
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

    const recentOrdersRaw = await db.select().from(ordersTable).orderBy(ordersTable.createdAt).limit(5);
    const recentOrders = await Promise.all(recentOrdersRaw.map(buildOrderResponse));

    res.json({
      totalOrders: Number(totalOrdersResult.count),
      totalRevenue: Number(totalRevenueResult.sum),
      totalProducts: Number(totalProductsResult.count),
      pendingOrders: Number(pendingOrdersResult.count),
      recentOrders,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
