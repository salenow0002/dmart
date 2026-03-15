import { Router } from "express";
import { db } from "@workspace/db";
import { cartsTable, cartItemsTable, productsTable } from "@workspace/db/schema";
import { eq, and } from "drizzle-orm";

const router = Router();

function getSessionId(req: import("express").Request): string {
  return (req.headers["x-session-id"] as string) || "default-session";
}

async function getOrCreateCart(sessionId: string) {
  let carts = await db.select().from(cartsTable).where(eq(cartsTable.sessionId, sessionId));
  if (!carts.length) {
    const created = await db.insert(cartsTable).values({ sessionId }).returning();
    return created[0];
  }
  return carts[0];
}

async function buildCartResponse(cartId: number) {
  const items = await db
    .select({
      id: cartItemsTable.id,
      productId: cartItemsTable.productId,
      productName: productsTable.name,
      productImage: productsTable.imageUrl,
      price: cartItemsTable.price,
      quantity: cartItemsTable.quantity,
    })
    .from(cartItemsTable)
    .leftJoin(productsTable, eq(cartItemsTable.productId, productsTable.id))
    .where(eq(cartItemsTable.cartId, cartId));

  const cartItems = items.map(item => ({
    id: item.id,
    productId: item.productId,
    productName: item.productName || "",
    productImage: item.productImage || "",
    price: Number(item.price),
    quantity: item.quantity,
    subtotal: Number(item.price) * item.quantity,
  }));

  const total = cartItems.reduce((sum, item) => sum + item.subtotal, 0);
  const itemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return { items: cartItems, total, itemCount };
}

router.get("/", async (req, res) => {
  try {
    const sessionId = getSessionId(req);
    const cart = await getOrCreateCart(sessionId);
    res.json(await buildCartResponse(cart.id));
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", async (req, res) => {
  try {
    const sessionId = getSessionId(req);
    const { productId, quantity } = req.body;

    const products = await db.select().from(productsTable).where(eq(productsTable.id, productId));
    if (!products.length) { res.status(404).json({ error: "Product not found" }); return; }

    const product = products[0];
    const cart = await getOrCreateCart(sessionId);

    const existingItem = await db
      .select()
      .from(cartItemsTable)
      .where(and(eq(cartItemsTable.cartId, cart.id), eq(cartItemsTable.productId, productId)));

    if (existingItem.length) {
      await db
        .update(cartItemsTable)
        .set({ quantity: existingItem[0].quantity + quantity })
        .where(eq(cartItemsTable.id, existingItem[0].id));
    } else {
      await db.insert(cartItemsTable).values({
        cartId: cart.id,
        productId,
        quantity,
        price: product.price,
      });
    }

    res.json(await buildCartResponse(cart.id));
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/:itemId", async (req, res) => {
  try {
    const sessionId = getSessionId(req);
    const itemId = Number(req.params.itemId);
    const { quantity } = req.body;
    const cart = await getOrCreateCart(sessionId);

    if (quantity <= 0) {
      await db.delete(cartItemsTable).where(and(eq(cartItemsTable.id, itemId), eq(cartItemsTable.cartId, cart.id)));
    } else {
      await db.update(cartItemsTable).set({ quantity }).where(and(eq(cartItemsTable.id, itemId), eq(cartItemsTable.cartId, cart.id)));
    }

    res.json(await buildCartResponse(cart.id));
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/:itemId", async (req, res) => {
  try {
    const sessionId = getSessionId(req);
    const itemId = Number(req.params.itemId);
    const cart = await getOrCreateCart(sessionId);

    await db.delete(cartItemsTable).where(and(eq(cartItemsTable.id, itemId), eq(cartItemsTable.cartId, cart.id)));
    res.json(await buildCartResponse(cart.id));
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
