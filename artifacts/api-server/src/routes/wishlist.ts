import { Router } from "express";
import { db } from "@workspace/db";
import { wishlistsTable, productsTable } from "@workspace/db/schema";
import { eq, and } from "drizzle-orm";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const sessionId = req.headers["x-session-id"] as string;
    if (!sessionId) { res.json({ items: [] }); return; }

    const items = await db
      .select({
        id: wishlistsTable.id,
        productId: wishlistsTable.productId,
        createdAt: wishlistsTable.createdAt,
        productName: productsTable.name,
        productPrice: productsTable.price,
        productOriginalPrice: productsTable.originalPrice,
        productImageUrl: productsTable.imageUrl,
        productSlug: productsTable.slug,
      })
      .from(wishlistsTable)
      .innerJoin(productsTable, eq(wishlistsTable.productId, productsTable.id))
      .where(eq(wishlistsTable.sessionId, sessionId));

    res.json({
      items: items.map(i => ({
        ...i,
        productPrice: Number(i.productPrice),
        productOriginalPrice: i.productOriginalPrice ? Number(i.productOriginalPrice) : null,
      })),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", async (req, res) => {
  try {
    const sessionId = req.headers["x-session-id"] as string;
    if (!sessionId) { res.status(400).json({ error: "Session ID required" }); return; }

    const { productId } = req.body;
    if (!productId) { res.status(400).json({ error: "Product ID required" }); return; }

    const existing = await db
      .select()
      .from(wishlistsTable)
      .where(and(eq(wishlistsTable.sessionId, sessionId), eq(wishlistsTable.productId, productId)));

    if (existing.length) {
      res.json({ message: "Already in wishlist", id: existing[0].id }); return;
    }

    const [item] = await db.insert(wishlistsTable).values({ sessionId, productId }).returning();
    res.status(201).json(item);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/:productId", async (req, res) => {
  try {
    const sessionId = req.headers["x-session-id"] as string;
    if (!sessionId) { res.status(400).json({ error: "Session ID required" }); return; }

    const productId = Number(req.params.productId);
    await db
      .delete(wishlistsTable)
      .where(and(eq(wishlistsTable.sessionId, sessionId), eq(wishlistsTable.productId, productId)));

    res.status(204).send();
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
