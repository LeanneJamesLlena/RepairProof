import { Router } from "express";
import { authenticate, currentMechanic } from "../controllers/auth";
import { requireMechanic } from "../middleware/auth";

export const authRouter = Router();
authRouter.post("/register", authenticate(true));
authRouter.post("/login", authenticate(false));
authRouter.get("/me", requireMechanic, currentMechanic);
