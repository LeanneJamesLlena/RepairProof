import { decideItem } from "../controllers/decisions";
import { Router } from "express";
import { customerPhoto, customerProposal } from "../controllers/customer";

export const customerRouter = Router();
customerRouter.use((_req, res, next) => {
  res.set({ "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" });
  next();
});
customerRouter.param("token", (_req, res, next, token: string) => {
  if (!/^[a-f0-9]{64}$/.test(token)) {
    res.status(404).json({ error: "Proposal not found." });
    return;
  }
  next();
});
customerRouter.post("/:token/decisions", decideItem);
customerRouter.get("/:token", customerProposal);
customerRouter.get("/:token/photos/:key", customerPhoto);
