import { cookies } from "next/headers";
import { REFRESH_TOKEN_TTL_SECONDS } from "./jwt-secrets";

const ACCESS_COOKIE = "access_token";
const REFRESH_COOKIE = "refresh_token";
const ACCESS_COOKIE_MAX_AGE = 60 * 15;

// A Secure cookie is dropped by the browser on a plain http:// origin — the
// VM deploy has no TLS cert yet (see deployment notes), so it must opt out
// explicitly via COOKIE_SECURE=false or every session cookie is silently
// discarded, bouncing every authenticated page back to /login. Defaults to
// the NODE_ENV check so a real HTTPS deployment stays secure without
// needing this var set at all.
const COOKIE_SECURE = process.env.COOKIE_SECURE
  ? process.env.COOKIE_SECURE === "true"
  : process.env.NODE_ENV === "production";

const baseCookieOptions = {
  httpOnly: true,
  secure: COOKIE_SECURE,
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
