import { Router } from "express";
import { requireMechanic } from "../middleware/auth";
import { createCase, listCases, reviseCase } from "../controllers/cases";

export const caseRouter = Router();
caseRouter.use(requireMechanic);
caseRouter.get("/", listCases);
caseRouter.post("/", createCase);
caseRouter.post("/:id/revisions", reviseCase);
