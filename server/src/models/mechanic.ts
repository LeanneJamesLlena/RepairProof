import { model, Schema } from "mongoose";

export const Mechanic = model("Mechanic", new Schema({
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true, select: false },
}, { timestamps: true }));
