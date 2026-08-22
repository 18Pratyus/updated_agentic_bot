import { readAccessToken } from "@/lib/auth/session-cookies";
import { verifyAccessToken } from "@/lib/auth/jwt-verify";

export async function getCurrentUser(): Promise<{ userId: string; username: string } | null> {
  const token = await readAccessToken();
  if (!token) return null;

  const payload = await verifyAccessToken(token);
  if (!payload) return null;

  return { userId: payload.sub, username: payload.username };
}
