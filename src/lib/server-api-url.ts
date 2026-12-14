import "server-only";

export function getServerApiUrl(): string {
  const apiUrl = process.env.API_PROXY_TARGET || process.env.NEXT_PUBLIC_API_URL;
  if (apiUrl) return apiUrl.replace(/\/+$/, "");
  if (process.env.NODE_ENV === "development") return "http://localhost:5000";

  throw new Error("Set API_PROXY_TARGET or NEXT_PUBLIC_API_URL to the server URL.");
}
