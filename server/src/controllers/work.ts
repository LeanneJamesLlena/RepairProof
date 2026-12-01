import type { RequestHandler } from "express";
import { z } from "zod";
import { RepairCase } from "../models/repairCase";
import { withDecisionHistory } from "../proposals/decisions";

const change = z.strictObject({
  revision: z.number().int().positive(),
  itemId: z.uuid(),
  status: z.enum(["In progress", "Completed"]),
});

export const updateWork: RequestHandler = async (req, res) => {
  const input = change.safeParse(req.body);
  if (!input.success) {
    res.status(400).json({ error: "Invalid repair status update." });
    return;
  }
  const owner = { _id: String(req.params.id), mechanic: res.locals.mechanicId };
  const repair = await RepairCase.findOne(owner).lean();
  if (!repair) {
    res.status(404).json({ error: "Case not found." });
    return;
  }
  const { itemId, revision, status } = input.data;
  if (repair.revisions.at(-1)?.number !== revision) {
    res.status(409).json({ error: "Refresh to see the latest revision." });
    return;
  }
  const proposal = withDecisionHistory(repair);
  const decision = proposal.decisions.find(d => d.itemId === itemId && d.revision === revision);
  if (decision?.status !== "Approved") {
    res.status(409).json({ error: "Only approved work can be updated." });
    return;
  }
  const previous = decision.progress.at(-1)?.status ?? "Approved";
  if (previous === status) {
    res.json(proposal);
    return;
  }
  if (!(previous === "Approved" && status === "In progress" || previous === "In progress" && status === "Completed")) {
    res.status(409).json({ error: "Work must be started before completion and completed work is final." });
    return;
  }
  const event = { itemId, approvalRevision: decision.sourceRevision, status };
  const updated = await RepairCase.findOneAndUpdate({
    ...owner, $expr: { $eq: [{ $size: "$revisions" }, revision] },
    workHistory: { $not: { $elemMatch: event } },
  }, { $push: { workHistory: { ...event, revision, changedAt: new Date() } } },
  { returnDocument: "after" }).lean();
  if (!updated) {
    res.status(409).json({ error: "Work changed. Refresh the case." });
    return;
  }
  res.json(withDecisionHistory(updated));
};
