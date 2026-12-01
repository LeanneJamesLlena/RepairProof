import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";

import { customerRouter } from "./routes/customer";
import { authRouter } from "./routes/auth";
import { caseRouter } from "./routes/cases";
import { Mechanic } from "./models/mechanic";
import type { NextFunction, Request, Response } from "express";

const app = express();
const port = Number(process.env.PORT) || 4000;

app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", db: mongoose.connection.readyState === 1 });
});

app.use("/api/auth", authRouter);
app.use("/api/customer", customerRouter);
app.use("/api/cases", caseRouter);
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  const status = err instanceof Error && "status" in err && typeof err.status === "number"
    && err.status >= 400 && err.status < 500 ? err.status : 500;
  res.status(status).json({ error: status === 500 ? "Server error." : "Invalid request body." });
});

async function start() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set");
  await mongoose.connect(uri);
  await Mechanic.init();
  app.listen(port);
}

start().catch((err) => {
  console.error(err);
  process.exit(1);
});