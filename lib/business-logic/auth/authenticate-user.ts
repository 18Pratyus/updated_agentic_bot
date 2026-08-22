import { db } from "@/lib/db/client";
import { verifyPassword } from "@/lib/auth/password-hash";
import type { LoginInput } from "@/lib/validation/auth-schema";

type UserRow = {
  user_id: string;
  username: string;
  password_hash: string;
};

export function authenticateUser(input: LoginInput) {
  const user = db
    .prepare<[string, string], UserRow>(
      `SELECT user_id, username, password_hash FROM users WHERE username = ? OR email = ?`
    )
    .get(input.usernameOrEmail, input.usernameOrEmail);

  if (!user || !verifyPassword(input.password, user.password_hash)) {
    return null;
  }

  db.prepare(`UPDATE users SET last_login_at = datetime('now') WHERE user_id = ?`).run(user.user_id);

  return { userId: user.user_id, username: user.username };
}
