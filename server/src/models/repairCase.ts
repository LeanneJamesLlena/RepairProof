import { model, Schema } from "mongoose";

const item = new Schema({
  itemId: { type: String, required: true },
  description: { type: String, required: true },
  priceCents: { type: Number, required: true },
}, { _id: false });

const revision = new Schema({
  number: { type: Number, required: true },
  createdAt: { type: Date, default: Date.now },
  problem: { type: String, required: true },
  items: [item],
  totalCents: { type: Number, required: true },
});

export const RepairCase = model("RepairCase", new Schema({
  mechanic: { type: Schema.Types.ObjectId, required: true, index: true },
  title: { type: String, required: true },
  customerToken: { type: String, unique: true, sparse: true, select: false },
  revisions: [revision],
  photos: [String],
  workHistory: [new Schema({
    revision: { type: Number, required: true },
    approvalRevision: { type: Number, required: true },
    itemId: { type: String, required: true },
    status: { type: String, enum: ["In progress", "Completed"], required: true },
    changedAt: { type: Date, required: true },
  }, { _id: false })],
  decisions: [new Schema({
    revision: { type: Number, required: true },
    itemId: { type: String, required: true },
    status: { type: String, enum: ["Approved", "Declined"], required: true },
    decidedAt: { type: Date, required: true },
  }, { _id: false })],
}, { timestamps: true }));
