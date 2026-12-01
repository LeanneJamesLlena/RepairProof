import bcrypt from "bcryptjs";
import { z } from "zod";
import type { RequestHandler } from "express";
import { Mechanic } from "../models/mechanic";
import { issueToken } from "../middleware/auth";

const credentials = z.strictObject({
  email: z.string().trim().toLowerCase().max(254).pipe(z.email()),
  password: z.string().min(8).refine(value => !bcrypt.truncates(value), "Password exceeds 72 bytes"),
});

export function authenticate(register: boolean): RequestHandler {
  return async (req, res) => {
    const input = credentials.safeParse(req.body);
    if (!input.success) {
      res.status(400).json({ error: "Enter a valid email and a password of at least 8 characters and at most 72 bytes." });
      return;
    }
    const { email, password } = input.data;
    let mechanic;
    if (register) {
      try {
        mechanic = await Mechanic.create({ email, passwordHash: await bcrypt.hash(password, 12) });
      } catch (error) {
        if (!(error instanceof Error && "code" in error && error.code === 11000)) throw error;
        res.status(409).json({ error: "An account already uses this email." });
        return;
      }
    } else {
      mechanic = await Mechanic.findOne({ email }).select("+passwordHash");
      if (!mechanic || !await bcrypt.compare(password, mechanic.passwordHash)) {
        res.status(401).json({ error: "Incorrect email or password." });
        return;
      }
    }
    res.status(register ? 201 : 200).json({ email, token: issueToken(mechanic._id.toString()) });
  };
}

export const currentMechanic: RequestHandler = async (_req, res) => {
  const mechanic = await Mechanic.findById(res.locals.mechanicId);
  if (!mechanic) {
    res.status(401).json({ error: "Please sign in again." });
    return;
  }
  res.json({ email: mechanic.email });
};
