import { createHash } from "node:crypto";
import { db } from "@/lib/db/client";
import { verifyRefreshToken } from "@/lib/auth/jwt-verify";
import { signAccessToken } from "@/lib/auth/jwt-sign";

type RefreshTokenRow = {
  token_id: string;
  user_id: string;
  revoked: number;
  expires_at: string;
};

type UserRow = { username: string };

export async function rotateAccessToken(refreshToken: string): Promise<string | null> {
  const payload = await verifyRefreshToken(refreshToken);
  if (!payload) return null;

  const tokenHash = createHash("sha256").update(refreshToken).digest("hex");
  const row = db
    .prepare<[string, string], RefreshTokenRow>(
      `SELECT token_id, user_id, revoked, expires_at FROM refresh_tokens WHERE token_id = ? AND token_hash = ?`
    )
    .get(payload.jti, tokenHash);

  if (!row || row.revoked || new Date(row.expires_at) < new Date()) {
    return null;
  }

  const user = db
    .prepare<[string], UserRow>(`SELECT username FROM users WHERE user_id = ?`)
    .get(row.user_id);
  if (!user) return null;

  return signAccessToken({ sub: row.user_id, username: user.username });
}
