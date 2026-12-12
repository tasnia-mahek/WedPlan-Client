import { getApiUrl } from "@/lib/api-url";

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly fieldErrors?: Record<string, string>,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`${getApiUrl()}${path}`, {
    ...init,
    credentials: "include",
  });

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new ApiError("The server returned an invalid response.", response.status);
  }

  if (!response.ok) {
    const body = payload && typeof payload === "object"
      ? payload as { message?: unknown; fieldErrors?: unknown }
      : {};
    const fieldErrors = body.fieldErrors && typeof body.fieldErrors === "object"
      ? body.fieldErrors as Record<string, string>
      : undefined;
    throw new ApiError(
      typeof body.message === "string" ? body.message : "The request could not be completed.",
      response.status,
      fieldErrors,
    );
  }

  return payload as T;
}
