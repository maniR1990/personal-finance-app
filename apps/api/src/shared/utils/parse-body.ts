import { BadRequestException } from "@nestjs/common";
import { type ZodTypeAny, z } from "zod";

export function parseBody<S extends ZodTypeAny>(schema: S, body: unknown): z.output<S> {
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    throw new BadRequestException(parsed.error.flatten());
  }
  return parsed.data;
}
