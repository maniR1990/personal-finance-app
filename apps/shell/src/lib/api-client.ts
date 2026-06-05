import { toast } from "@personalfinance/platform";

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly body?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export async function apiFetch<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const res = await fetch(path, {
    ...init,
    headers: {
      Accept: "application/json",
      ...(init?.body != null ? { "Content-Type": "application/json" } : {}),
      ...init?.headers,
    },
  });

  const text = await res.text();
  let data: unknown;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  if (!res.ok) {
    const message =
      typeof data === "object" &&
      data != null &&
      "message" in data &&
      typeof (data as { message: unknown }).message === "string"
        ? (data as { message: string }).message
        : `Request failed (${res.status})`;
    throw new ApiError(message, res.status, data);
  }

  return data as T;
}

export async function apiMutate<T>(
  path: string,
  init: RequestInit,
  options?: { successMessage?: string; errorMessage?: string },
): Promise<T> {
  try {
    const result = await apiFetch<T>(path, init);
    if (options?.successMessage) {
      toast.success(options.successMessage);
    }
    return result;
  } catch (error) {
    const message =
      error instanceof ApiError
        ? error.message
        : options?.errorMessage ?? "Something went wrong";
    toast.error(message);
    throw error;
  }
}
