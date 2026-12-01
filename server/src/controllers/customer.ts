import { withDecisionHistory } from "../proposals/decisions";
import { randomBytes } from "node:crypto";
import type { RequestHandler } from "express";
import { RepairCase } from "../models/repairCase";
import { readPhoto } from "../storage/photos";

export const shareCase: RequestHandler = async (req, res) => {
  const owner = { _id: String(req.params.id), mechanic: res.locals.mechanicId };
  // Only the first request sets the token, including for cases created before sharing existed.
  await RepairCase.updateOne({ ...owner, customerToken: { $exists: false } },
    { $set: { customerToken: randomBytes(32).toString("hex") } });
  const repair = await RepairCase.findOne(owner).select("+customerToken").lean();
  if (!repair?.customerToken) {
    res.status(404).json({ error: "Case not found." });
    return;
  }
  res.set("Cache-Control", "no-store").json({ path: "/customer/" + repair.customerToken });
};

export const customerProposal: RequestHandler = async (req, res) => {
  const proposal = await RepairCase.findOne({ customerToken: String(req.params.token) })
    .select("title revisions photos workHistory decisions -_id").lean();
  if (!proposal) {
    res.status(404).json({ error: "Proposal not found." });
    return;
  }
  res.json(withDecisionHistory(proposal));
};

export const customerPhoto: RequestHandler = async (req, res) => {
  const key = String(req.params.key);
  if (!/^[a-f0-9-]{36}\.(png|jpg)$/.test(key) || !await RepairCase.exists({
    customerToken: String(req.params.token), photos: key,
  })) {
    res.status(404).json({ error: "Photo not found." });
    return;
  }
  res.type(key.endsWith(".png") ? "png" : "jpg").send(await readPhoto(key));
};
