import { withDecisionHistory } from "../proposals/decisions";
import type { RequestHandler } from "express";
import multer from "multer";
import { RepairCase } from "../models/repairCase";
import { photoExtension, readPhoto, removePhoto, savePhoto } from "../storage/photos";

const upload = multer({ storage: multer.memoryStorage(), limits: {
  fileSize: 5 * 1024 * 1024, files: 1, fields: 0,
} }).single("photo");

export const parsePhoto: RequestHandler = (req, res, next) => {
  upload(req, res, (error: unknown) => {
    if (!error) return next();
    const tooLarge = error instanceof multer.MulterError && error.code === "LIMIT_FILE_SIZE";
    res.status(tooLarge ? 413 : 400).json({ error: tooLarge ? "Photos must be 5 MiB or smaller." : "Choose one photo." });
  });
};

export const checkCase: RequestHandler = async (req, res, next) => {
  const id = String(req.params.id);
  if (!/^[0-9a-f]{24}$/i.test(id)) {
    res.status(400).json({ error: "Invalid case identifier." });
    return;
  }
  if (!await RepairCase.exists({ _id: id, mechanic: res.locals.mechanicId })) {
    res.status(404).json({ error: "Case not found." });
    return;
  }
  next();
};

export const attachPhoto: RequestHandler = async (req, res) => {
  const file = req.file;
  if (!file) {
    res.status(400).json({ error: "Choose one photo." });
    return;
  }
  const extension = photoExtension(file.buffer);
  if (!extension) {
    res.status(415).json({ error: "Choose a JPEG or PNG photo." });
    return;
  }
  const key = await savePhoto(file.buffer, extension);
  try {
    const updated = await RepairCase.findOneAndUpdate(
      { _id: String(req.params.id), mechanic: res.locals.mechanicId },
      { $push: { photos: key } }, { returnDocument: "after" });
    if (updated) {
      res.status(201).json(withDecisionHistory(updated.toObject()));
      return;
    }
  } catch (error) {
    await removePhoto(key);
    throw error;
  }
  await removePhoto(key);
  res.status(404).json({ error: "Case not found." });
};

const validPhotoKey = /^[a-f0-9-]{36}\.(jpg|png)$/;

export const detachPhoto: RequestHandler = async (req, res) => {
  const key = String(req.params.key);
  const owner = { _id: String(req.params.id), mechanic: res.locals.mechanicId };
  if (!validPhotoKey.test(key) || !await RepairCase.exists({ ...owner, photos: key })) {
    res.status(404).json({ error: "Photo not found." });
    return;
  }
  try {
    await removePhoto(key);
  } catch (error) {
    // A retry can finish removing the reference if the file is already gone.
    if (!(error instanceof Error && "code" in error && error.code === "ENOENT")) throw error;
  }
  const updated = await RepairCase.findOneAndUpdate(owner, { $pull: { photos: key } },
    { returnDocument: "after", timestamps: false });
  if (!updated) {
    res.status(404).json({ error: "Case not found." });
    return;
  }
  res.json(withDecisionHistory(updated.toObject()));
};

export const viewPhoto: RequestHandler = async (req, res) => {
  const key = String(req.params.key);
  if (!validPhotoKey.test(key) || !await RepairCase.exists({
    _id: String(req.params.id), mechanic: res.locals.mechanicId, photos: key,
  })) {
    res.status(404).json({ error: "Photo not found." });
    return;
  }
  res.set({ "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" })
    .type(key.endsWith(".png") ? "png" : "jpg").send(await readPhoto(key));
};
