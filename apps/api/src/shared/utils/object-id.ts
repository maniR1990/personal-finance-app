import { randomBytes } from "node:crypto";

/** 24-char hex string suitable for Prisma `@db.ObjectId` embedded ids */
export function newObjectId(): string {
  return randomBytes(12).toString("hex");
}
