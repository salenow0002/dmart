import { Router } from "express";
import { db } from "@workspace/db";
import { ordersTable, orderItemsTable, cartsTable, cartItemsTable, productsTable, addressesTable, settingsTable } from "@workspace/db/schema";
import { eq, and } from "drizzle-orm";

const router = Router();

function getSessionId(req: import("express").Request): string {
  return (req.headers["x-session-id"] as string) || "default-session";
}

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

router.get("/", async (req, res) => {
  try {
    const sessionId = getSessionId(req);
    const orders = await db.select().from(ordersTable).where(eq(ordersTable.sessionId, sessionId)).orderBy(ordersTable.createdAt);
    const result = await Promise.all(orders.map(buildOrderResponse));
    res.json({ orders: result });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", async (req, res) => {
  try {
    const sessionId = getSessionId(req);
    const { addressId, paymentMethod, notes } = req.body;

    const carts = await db.select().from(cartsTable).where(eq(cartsTable.sessionId, sessionId));
    if (!carts.length) { res.status(400).json({ error: "Cart is empty" }); return; }

    const cart = carts[0];
    const cartItems = await db
      .select({
        id: cartItemsTable.id,
        productId: cartItemsTable.productId,
        quantity: cartItemsTable.quantity,
        price: cartItemsTable.price,
        productName: productsTable.name,
        productImage: productsTable.imageUrl,
      })
      .from(cartItemsTable)
      .leftJoin(productsTable, eq(cartItemsTable.productId, productsTable.id))
      .where(eq(cartItemsTable.cartId, cart.id));

    if (!cartItems.length) { res.status(400).json({ error: "Cart is empty" }); return; }

    const subtotal = cartItems.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);

    const settingsRows = await db.select().from(settingsTable);
    const settings: Record<string, string> = {};
    settingsRows.forEach(s => { settings[s.key] = s.value; });
    const freeShippingThreshold = Number(settings.freeShippingThreshold) || 500;
    const deliveryCharge = Number(settings.deliveryCharge) || 49;
    const shippingCost = subtotal >= freeShippingThreshold ? 0 : deliveryCharge;
    const total = subtotal + shippingCost;

    const [order] = await db.insert(ordersTable).values({
      sessionId,
      status: "pending",
      subtotal: subtotal.toString(),
      shippingCost: shippingCost.toString(),
      total: total.toString(),
      addressId: addressId || null,
      paymentMethod,
      paymentStatus: paymentMethod === "cod" ? "pending" : "paid",
      notes,
    }).returning();

    await db.insert(orderItemsTable).values(
      cartItems.map(item => ({
        orderId: order.id,
        productId: item.productId!,
        productName: item.productName || "",
        productImage: item.productImage || "",
        price: item.price,
        quantity: item.quantity,
        subtotal: (Number(item.price) * item.quantity).toString(),
      }))
    );

    await db.delete(cartItemsTable).where(eq(cartItemsTable.cartId, cart.id));

    res.status(201).json(await buildOrderResponse(order));
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const sessionId = getSessionId(req);
    const id = Number(req.params.id);
    const orders = await db.select().from(ordersTable).where(
      and(eq(ordersTable.id, id), eq(ordersTable.sessionId, sessionId))
    );
    if (!orders.length) { res.status(404).json({ error: "Not found" }); return; }
    res.json(await buildOrderResponse(orders[0]));
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
