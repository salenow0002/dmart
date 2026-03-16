import { Router } from "express";
import { db } from "@workspace/db";
import { productsTable, categoriesTable } from "@workspace/db/schema";
import { eq, ilike, and, sql, asc } from "drizzle-orm";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const { category_id, search, featured, limit = 20, offset = 0 } = req.query;
    const conditions = [];

    if (category_id) conditions.push(eq(productsTable.categoryId, Number(category_id)));
    if (search) conditions.push(ilike(productsTable.name, `%${search}%`));
    if (featured === "true") conditions.push(eq(productsTable.featured, true));

    const where = conditions.length > 0 ? and(...conditions) : undefined;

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
        specifications: productsTable.specifications,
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
        discountPercent: productsTable.discountPercent,
        sortOrder: productsTable.sortOrder,
        createdAt: productsTable.createdAt,
      })
      .from(productsTable)
      .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
      .where(where)
      .orderBy(asc(productsTable.sortOrder), asc(productsTable.id))
      .limit(Number(limit))
      .offset(Number(offset));

    const total = await db
      .select({ count: sql<number>`count(*)` })
      .from(productsTable)
      .where(where);

    res.json({
      products: products.map(p => ({
        ...p,
        price: Number(p.price),
        originalPrice: p.originalPrice ? Number(p.originalPrice) : undefined,
        rating: p.rating ? Number(p.rating) : 0,
        images: p.images || (p.imageUrl ? [p.imageUrl] : []),
      })),
      total: Number(total[0].count),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/:id", async (req, res): Promise<void> => {
  try {
    const id = Number(req.params.id);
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
        specifications: productsTable.specifications,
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
        discountPercent: productsTable.discountPercent,
        createdAt: productsTable.createdAt,
      })
      .from(productsTable)
      .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
      .where(eq(productsTable.id, id));

    if (!products.length) {
      res.status(404).json({ error: "Not found" });
      return;
    }

    const p = products[0];
    res.json({
      ...p,
      price: Number(p.price),
      originalPrice: p.originalPrice ? Number(p.originalPrice) : undefined,
      rating: p.rating ? Number(p.rating) : 0,
      images: p.images || (p.imageUrl ? [p.imageUrl] : []),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
