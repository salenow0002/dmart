import { Router } from "express";
import { db } from "@workspace/db";
import { addressesTable } from "@workspace/db/schema";
import { eq, and } from "drizzle-orm";

const router = Router();

function getSessionId(req: import("express").Request): string {
  return (req.headers["x-session-id"] as string) || "default-session";
}

router.get("/", async (req, res) => {
  try {
    const sessionId = getSessionId(req);
    const addresses = await db.select().from(addressesTable).where(eq(addressesTable.sessionId, sessionId));
    res.json({ addresses });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", async (req, res) => {
  try {
    const sessionId = getSessionId(req);
    const { fullName, phone, addressLine1, addressLine2, city, state, postalCode, country = "US", isDefault = false } = req.body;

    if (isDefault) {
      await db.update(addressesTable).set({ isDefault: false }).where(eq(addressesTable.sessionId, sessionId));
    }

    const created = await db.insert(addressesTable).values({
      sessionId,
      fullName,
      phone,
      addressLine1,
      addressLine2,
      city,
      state,
      postalCode,
      country,
      isDefault,
    }).returning();

    res.status(201).json(created[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const sessionId = getSessionId(req);
    const id = Number(req.params.id);
    const { fullName, phone, addressLine1, addressLine2, city, state, postalCode, country = "US", isDefault = false } = req.body;

    if (isDefault) {
      await db.update(addressesTable).set({ isDefault: false }).where(eq(addressesTable.sessionId, sessionId));
    }

    const updated = await db
      .update(addressesTable)
      .set({ fullName, phone, addressLine1, addressLine2, city, state, postalCode, country, isDefault })
      .where(and(eq(addressesTable.id, id), eq(addressesTable.sessionId, sessionId)))
      .returning();

    if (!updated.length) { res.status(404).json({ error: "Not found" }); return; }
    res.json(updated[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const sessionId = getSessionId(req);
    const id = Number(req.params.id);
    await db.delete(addressesTable).where(and(eq(addressesTable.id, id), eq(addressesTable.sessionId, sessionId)));
    res.status(204).send();
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
