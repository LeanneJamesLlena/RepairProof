import type { RequestHandler } from "express";
import { z } from "zod";
import { RepairCase } from "../models/repairCase";

const input = z.strictObject({
  revision: z.number().int().positive(),
  itemId: z.uuid(),
  status: z.enum(["Approved", "Declined"]),
});

export const decideItem: RequestHandler = async (req, res) => {
  const parsed = input.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid repair item decision." });
    return;
  }
  const { revision, itemId, status } = parsed.data;
  const token = { customerToken: String(req.params.token) };
  const fields = "title revisions photos decisions -_id";
  // Check and append in one write so a simultaneous revision or decision cannot supersede this choice.
  const updated = await RepairCase.findOneAndUpdate({
    ...token, $expr: { $eq: [{ $size: "$revisions" }, revision] },
    revisions: { $elemMatch: { number: revision, "items.itemId": itemId } },
    decisions: { $not: { $elemMatch: { revision, itemId } } },
  }, { $push: { decisions: { revision, itemId, status, decidedAt: new Date() } } },
  { returnDocument: "after" }).select(fields).lean();
  if (updated) {
    res.status(201).json(updated);
    return;
  }
  const current = await RepairCase.findOne(token).select(fields).lean();
  if (!current) {
    res.status(404).json({ error: "Proposal not found." });
  } else if (current.revisions.at(-1)?.number !== revision) {
    res.status(409).json({ error: "The proposal changed. Refresh and review the latest revision." });
  } else if (!current.revisions.at(-1)?.items.some(item => item.itemId === itemId)) {
    res.status(404).json({ error: "Repair item not found." });
  } else if (current.decisions?.some(d => d.revision === revision && d.itemId === itemId && d.status === status)) {
    res.json(current);
  } else {
    res.status(409).json({ error: "A decision was already recorded. Refresh to see it." });
  }
};
