export function apiPort(): number {
  return Number(process.env.PORT ?? 3333);
}

export function corsOrigins(): string[] {
  const raw = process.env.API_CORS_ORIGINS;
  if (!raw?.trim()) {
    return ["http://localhost:3000"];
  }
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}
