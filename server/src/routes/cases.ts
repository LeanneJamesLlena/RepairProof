import { attachPhoto, checkCase, parsePhoto, viewPhoto } from "../controllers/photos";
import { Router } from "express";
import { requireMechanic } from "../middleware/auth";
import { createCase, listCases, reviseCase } from "../controllers/cases";

export const caseRouter = Router();
caseRouter.use(requireMechanic);
caseRouter.get("/", listCases);
caseRouter.post("/", createCase);
caseRouter.post("/:id/revisions", reviseCase);
caseRouter.post("/:id/photos", checkCase, parsePhoto, attachPhoto);
caseRouter.get("/:id/photos/:key", checkCase, viewPhoto);
