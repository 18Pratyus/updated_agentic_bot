import { readAccessToken } from "@/lib/auth/session-cookies";

const BACKEND_API_URL = process.env.BACKEND_API_URL ?? "http://localhost:8000";

export class BackendError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export async function backendFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const token = await readAccessToken();
  const response = await fetch(`${BACKEND_API_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init?.headers,
    },
    cache: "no-store",
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new BackendError(response.status, body.detail ?? `Backend request failed: ${response.status}`);
  }

  return response.json() as Promise<T>;
}
