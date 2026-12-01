import { attachPhoto, detachPhoto, checkCase, parsePhoto, viewPhoto } from "../controllers/photos";
import { updateWork } from "../controllers/work";
import { shareCase } from "../controllers/customer";
import { Router } from "express";
import { requireMechanic } from "../middleware/auth";
import { createCase, listCases, reviseCase } from "../controllers/cases";

export const caseRouter = Router();
caseRouter.use(requireMechanic);
caseRouter.post("/:id/customer-link", checkCase, shareCase);
caseRouter.post("/:id/work", checkCase, updateWork);
caseRouter.get("/", listCases);
caseRouter.post("/", createCase);
caseRouter.post("/:id/revisions", reviseCase);
caseRouter.post("/:id/photos", checkCase, parsePhoto, attachPhoto);
caseRouter.get("/:id/photos/:key", checkCase, viewPhoto);
caseRouter.delete("/:id/photos/:key", checkCase, detachPhoto);
