import { randomUUID } from "node:crypto";
import { db } from "@/lib/db/client";
import { hashPassword } from "@/lib/auth/password-hash";
import type { RegisterInput } from "@/lib/validation/auth-schema";

export class UserAlreadyExistsError extends Error {}

type UserRow = { user_id: string };

export function registerUser(input: RegisterInput) {
  const existing = db
    .prepare<[string, string], UserRow>("SELECT user_id FROM users WHERE username = ? OR email = ?")
    .get(input.username, input.email);

  if (existing) {
    throw new UserAlreadyExistsError("Username or email is already registered");
  }

  const userId = randomUUID();
  const passwordHash = hashPassword(input.password);

  db.prepare(
    `INSERT INTO users (user_id, username, email, password_hash) VALUES (?, ?, ?, ?)`
  ).run(userId, input.username, input.email, passwordHash);

  return { userId, username: input.username };
}
