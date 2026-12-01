import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { isObjectIdOrHexString } from "mongoose";

const secret = process.env.JWT_SECRET;
if (!secret || secret === "change-me") throw new Error("Set a private JWT_SECRET in server/.env");

export function issueToken(id: string) {
  return jwt.sign({}, secret!, { subject: id, expiresIn: "8h", algorithm: "HS256" });
}

export const requireMechanic: RequestHandler = (req, res, next) => {
  const token = /^Bearer (\S+)$/i.exec(req.get("authorization") ?? "")?.[1];
  try {
    const claims = jwt.verify(token ?? "", secret, { algorithms: ["HS256"] });
    if (typeof claims === "string" || !isObjectIdOrHexString(claims.sub)) throw new Error();
    res.locals.mechanicId = claims.sub;
  } catch {
    res.status(401).json({ error: "Please sign in again." });
    return;
  }
  next();
};
