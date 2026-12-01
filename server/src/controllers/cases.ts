import { withDecisionHistory } from "../proposals/decisions";
import type { RequestHandler } from "express";
import { z } from "zod";
import { RepairCase } from "../models/repairCase";

const proposal = z.strictObject({
  problem: z.string().trim().min(1).max(4000),
  items: z.array(z.strictObject({
    itemId: z.uuid(),
    description: z.string().trim().min(1).max(500),
    priceCents: z.number().int().min(0).max(999999999),
  })).min(1).max(100).refine(items => new Set(items.map(item => item.itemId)).size === items.length,
    "Each repair item needs a unique identifier."),
});
const createInput = proposal.extend({ title: z.string().trim().min(1).max(120) });
const reviseInput = proposal.extend({ baseRevision: z.number().int().positive() });

function snapshot({ problem, items }: z.infer<typeof proposal>, number: number) {
  return { number, problem, items, totalCents: items.reduce((sum, item) => sum + item.priceCents, 0) };
}

export const listCases: RequestHandler = async (_req, res) => {
  const cases = await RepairCase.find({ mechanic: res.locals.mechanicId }).select("title revisions photos workHistory decisions updatedAt").sort({ updatedAt: -1 }).lean();
  res.json(cases.map(withDecisionHistory));
};

export const createCase: RequestHandler = async (req, res) => {
  const input = createInput.safeParse(req.body);
  if (!input.success) {
    res.status(400).json({ error: input.error.issues[0].message });
    return;
  }
  const created = await RepairCase.create({ mechanic: res.locals.mechanicId, title: input.data.title,
    revisions: [snapshot(input.data, 1)] });
  res.status(201).json(created);
};

export const reviseCase: RequestHandler = async (req, res) => {
  const input = reviseInput.safeParse(req.body);
  if (!input.success || !z.string().regex(/^[a-f0-9]{24}$/i).safeParse(req.params.id).success) {
    res.status(400).json({ error: input.success ? "Invalid case identifier." : input.error.issues[0].message });
    return;
  }
  const owner = { _id: String(req.params.id), mechanic: res.locals.mechanicId };
  const number = input.data.baseRevision + 1;
  const updated = await RepairCase.findOneAndUpdate(
    { ...owner, $expr: { $eq: [{ $size: "$revisions" }, input.data.baseRevision] } },
    { $push: { revisions: snapshot(input.data, number) } }, { returnDocument: "after" });
  if (!updated) {
    const exists = await RepairCase.exists(owner);
    res.status(exists ? 409 : 404).json({ error: exists ? "This proposal changed. Reload before editing." : "Case not found." });
    return;
  }
  res.status(201).json(withDecisionHistory(updated.toObject()));
};
