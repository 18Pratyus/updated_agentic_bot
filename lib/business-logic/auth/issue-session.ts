import { createHash, randomUUID } from "node:crypto";
import { db } from "@/lib/db/client";
import { signAccessToken, signRefreshToken } from "@/lib/auth/jwt-sign";
import { setSessionCookies } from "@/lib/auth/session-cookies";
import { REFRESH_TOKEN_TTL_SECONDS } from "@/lib/auth/jwt-secrets";

export async function issueSession(user: { userId: string; username: string }, deviceInfo?: string) {
  const accessToken = await signAccessToken({ sub: user.userId, username: user.username });

  const tokenId = randomUUID();
  const refreshToken = await signRefreshToken({ sub: user.userId, jti: tokenId });
  const tokenHash = createHash("sha256").update(refreshToken).digest("hex");
  const expiresAt = new Date(Date.now() + REFRESH_TOKEN_TTL_SECONDS * 1000).toISOString();

  db.prepare(
    `INSERT INTO refresh_tokens (token_id, user_id, token_hash, device_info, expires_at) VALUES (?, ?, ?, ?, ?)`
  ).run(tokenId, user.userId, tokenHash, deviceInfo ?? null, expiresAt);

  await setSessionCookies(accessToken, refreshToken);
}
