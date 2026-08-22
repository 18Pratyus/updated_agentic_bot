import { cookies } from "next/headers";
import { REFRESH_TOKEN_TTL_SECONDS } from "./jwt-secrets";

const ACCESS_COOKIE = "access_token";
const REFRESH_COOKIE = "refresh_token";
const ACCESS_COOKIE_MAX_AGE = 60 * 15;

const baseCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
};

export async function setAccessCookie(accessToken: string) {
  const store = await cookies();
  store.set(ACCESS_COOKIE, accessToken, { ...baseCookieOptions, maxAge: ACCESS_COOKIE_MAX_AGE });
}

export async function setRefreshCookie(refreshToken: string) {
  const store = await cookies();
  store.set(REFRESH_COOKIE, refreshToken, { ...baseCookieOptions, maxAge: REFRESH_TOKEN_TTL_SECONDS });
}

export async function setSessionCookies(accessToken: string, refreshToken: string) {
  await setAccessCookie(accessToken);
  await setRefreshCookie(refreshToken);
}

export async function clearSessionCookies() {
  const store = await cookies();
  store.delete(ACCESS_COOKIE);
  store.delete(REFRESH_COOKIE);
}

export async function readAccessToken(): Promise<string | undefined> {
  const store = await cookies();
  return store.get(ACCESS_COOKIE)?.value;
}

export async function readRefreshToken(): Promise<string | undefined> {
  const store = await cookies();
  return store.get(REFRESH_COOKIE)?.value;
}
