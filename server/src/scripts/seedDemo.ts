import "dotenv/config";
import bcrypt from "bcryptjs";
import { randomBytes, randomUUID } from "node:crypto";
import mongoose from "mongoose";
import { Mechanic } from "../models/mechanic";
import { RepairCase } from "../models/repairCase";

const email = "mechanic@repairproof.example";
const mechanicId = "65b000000000000000000001";
const caseId = "65b000000000000000000002";

async function seedDemo() {
  const uri = process.env.MONGODB_URI;
  const password = process.env.DEMO_PASSWORD;
  if (!uri || !password || password.length < 8 || bcrypt.truncates(password)) {
    throw new Error("Set MONGODB_URI and a DEMO_PASSWORD of at least 8 characters and at most 72 bytes in server/.env.");
  }
  await mongoose.connect(uri);
  await Promise.all([Mechanic.init(), RepairCase.init()]);
  await Mechanic.updateOne({ _id: mechanicId, email }, {
    $set: { passwordHash: await bcrypt.hash(password, 12) },
  }, { upsert: true });

  const now = Date.now();
  const minutesAgo = (minutes: number) => new Date(now - minutes * 60_000);
  const pads = { itemId: randomUUID(), description: "Replace front brake pads", priceCents: 12000 };
  const filter = { itemId: randomUUID(), description: "Replace cabin air filter", priceCents: 3000 };
  const problem = "Front brakes squeal when slowing down. The cabin air filter is clogged.";
  await RepairCase.updateOne({ _id: caseId, mechanic: mechanicId }, {
    $setOnInsert: { customerToken: randomBytes(32).toString("hex") },
    $set: {
      title: "Demo · Brake pads and cabin filter",
      revisions: [
        { number: 1, createdAt: minutesAgo(60), problem, items: [pads, filter], totalCents: 15000 },
        { number: 2, createdAt: minutesAgo(15), problem: problem + " A different filter is needed for this model.",
          items: [pads, { ...filter, priceCents: 4000 }], totalCents: 16000 },
      ],
      decisions: [pads, filter].map(item => ({
        revision: 1, itemId: item.itemId, status: "Approved", decidedAt: minutesAgo(40),
      })),
      workHistory: [{ revision: 1, approvalRevision: 1, itemId: pads.itemId, status: "In progress", changedAt: minutesAgo(30) }],
    },
  }, { upsert: true, runValidators: true });
  process.stdout.write("Demo ready. Sign in as " + email + " using DEMO_PASSWORD.\n");
}

seedDemo().catch((error: unknown) => {
  process.stderr.write((error instanceof Error ? error.message : "Demo setup failed.") + "\n");
  process.exitCode = 1;
}).finally(() => mongoose.disconnect());
