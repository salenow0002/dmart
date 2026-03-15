import { Router } from "express";
import { db } from "@workspace/db";
import { settingsTable, bannersTable } from "@workspace/db/schema";
import { asc } from "drizzle-orm";

const router = Router();

router.get("/", async (_req, res) => {
  try {
    const settings = await db.select().from(settingsTable);
    const obj: Record<string, string> = {};
    settings.forEach(s => { obj[s.key] = s.value; });
    res.json(obj);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/banners", async (_req, res) => {
  try {
    const banners = await db.select().from(bannersTable).orderBy(asc(bannersTable.sortOrder));
    res.json({ banners: banners.filter(b => b.isActive) });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
