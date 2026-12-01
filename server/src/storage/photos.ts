import { randomUUID } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";

const directory = resolve(__dirname, "../../uploads");

export function photoExtension(bytes: Buffer) {
  if (bytes.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex"))) return "png";
  if (bytes.subarray(0, 3).equals(Buffer.from("ffd8ff", "hex"))) return "jpg";
  return undefined;
}

export async function savePhoto(bytes: Buffer, extension: "jpg" | "png") {
  await mkdir(directory, { recursive: true });
  const key = randomUUID() + "." + extension;
  await writeFile(join(directory, key), bytes, { flag: "wx" });
  return key;
}

export const readPhoto = (key: string) => readFile(join(directory, key));
export const removePhoto = (key: string) => unlink(join(directory, key));
