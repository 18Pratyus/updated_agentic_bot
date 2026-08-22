import { db } from "@/lib/db/client";
import { verifyRefreshToken } from "@/lib/auth/jwt-verify";
import { clearSessionCookies } from "@/lib/auth/session-cookies";

export async function revokeSession(refreshToken: string | undefined) {
  if (refreshToken) {
    const payload = await verifyRefreshToken(refreshToken);
    if (payload?.jti) {
      db.prepare(`UPDATE refresh_tokens SET revoked = 1 WHERE token_id = ?`).run(payload.jti);
    }
  }
  await clearSessionCookies();
}
