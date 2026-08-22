function requireSecret(name: "JWT_ACCESS_SECRET" | "JWT_REFRESH_SECRET"): Uint8Array {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required env var: ${name}`);
  }
  return new TextEncoder().encode(value);
}

export const ACCESS_TOKEN_SECRET = requireSecret("JWT_ACCESS_SECRET");
export const REFRESH_TOKEN_SECRET = requireSecret("JWT_REFRESH_SECRET");

export const ACCESS_TOKEN_TTL = "15m";
export const REFRESH_TOKEN_TTL = "7d";
export const REFRESH_TOKEN_TTL_SECONDS = 60 * 60 * 24 * 7;
