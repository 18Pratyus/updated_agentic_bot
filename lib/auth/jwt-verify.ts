import { jwtVerify } from "jose";
import { ACCESS_TOKEN_SECRET, REFRESH_TOKEN_SECRET } from "./jwt-secrets";
import type { AccessTokenPayload, RefreshTokenPayload } from "./jwt-sign";

export async function verifyAccessToken(token: string): Promise<AccessTokenPayload | null> {
  try {
    const { payload } = await jwtVerify(token, ACCESS_TOKEN_SECRET);
    return payload as unknown as AccessTokenPayload;
  } catch {
    return null;
  }
}

export async function verifyRefreshToken(token: string): Promise<RefreshTokenPayload | null> {
  try {
    const { payload } = await jwtVerify(token, REFRESH_TOKEN_SECRET);
    return payload as unknown as RefreshTokenPayload;
  } catch {
    return null;
  }
}
