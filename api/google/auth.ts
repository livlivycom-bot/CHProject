import type { Context } from "hono";
import { setCookie } from "hono/cookie";
import { env } from "../lib/env";
import { getSessionCookieOptions } from "../lib/cookies";
import { Session } from "@contracts/constants";
import { signSessionToken } from "../kimi/session";
import { upsertUser } from "../queries/users";

// ── Token exchange ─────────────────────────────────────────────────────────────

interface GoogleTokenResponse {
  access_token: string;
  id_token: string;
  token_type: string;
  expires_in: number;
  refresh_token?: string;
  scope: string;
}

async function exchangeGoogleCode(
  code: string,
  redirectUri: string,
): Promise<GoogleTokenResponse> {
  const body = new URLSearchParams({
    grant_type: "authorization_code",
    code,
    client_id: env.googleClientId,
    client_secret: env.googleClientSecret,
    redirect_uri: redirectUri,
  });

  const resp = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString(),
  });

  if (!resp.ok) {
    const text = await resp.text();
    throw new Error(`Google token exchange failed (${resp.status}): ${text}`);
  }

  return resp.json() as Promise<GoogleTokenResponse>;
}

// ── User info ─────────────────────────────────────────────────────────────────

interface GoogleUserInfo {
  sub: string;        // Unique Google user ID
  name: string;
  email: string;
  picture: string;
  email_verified: boolean;
}

async function fetchGoogleUserInfo(accessToken: string): Promise<GoogleUserInfo> {
  const resp = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!resp.ok) {
    throw new Error(`Failed to fetch Google user info (${resp.status})`);
  }

  return resp.json() as Promise<GoogleUserInfo>;
}

// ── Callback handler ───────────────────────────────────────────────────────────

export function createGoogleCallbackHandler() {
  return async (c: Context) => {
    const code = c.req.query("code");
    const error = c.req.query("error");

    if (error) {
      if (error === "access_denied") return c.redirect("/login", 302);
      return c.json({ error }, 400);
    }

    if (!code) {
      return c.json({ error: "Missing authorization code" }, 400);
    }

    try {
      const redirectUri = `${new URL(c.req.url).origin}/api/oauth/google/callback`;

      // 1. Exchange code for tokens
      const tokens = await exchangeGoogleCode(code, redirectUri);

      // 2. Fetch user profile from Google
      const profile = await fetchGoogleUserInfo(tokens.access_token);

      if (!profile.email_verified) {
        return c.json({ error: "Google account email is not verified" }, 400);
      }

      // 3. Upsert into users table — use "google:<sub>" as unionId to avoid
      //    collisions with any other OAuth providers stored in the same table.
      const unionId = `google:${profile.sub}`;
      await upsertUser({
        unionId,
        name: profile.name,
        email: profile.email,
        avatar: profile.picture,
        lastSignInAt: new Date(),
      });

      // 4. Sign a session cookie (same mechanism as Kimi OAuth)
      const token = await signSessionToken({
        unionId,
        clientId: env.googleClientId,
      });

      const cookieOpts = getSessionCookieOptions(c.req.raw.headers);
      setCookie(c, Session.cookieName, token, {
        ...cookieOpts,
        maxAge: Session.maxAgeMs / 1000,
      });

      return c.redirect("/", 302);
    } catch (err) {
      console.error("[Google OAuth] Callback failed:", err);
      return c.redirect("/login?error=oauth_failed", 302);
    }
  };
}

export function createGoogleTokenLoginHandler() {
  return async (c: Context) => {
    try {
      const body = await c.req.json();
      const accessToken = body.accessToken;
      if (!accessToken) {
        return c.json({ error: "Missing access token" }, 400);
      }

      // 1. Fetch user profile from Google
      const profile = await fetchGoogleUserInfo(accessToken);

      if (!profile.email_verified) {
        return c.json({ error: "Google account email is not verified" }, 400);
      }

      // 2. Upsert into users table
      const unionId = `google:${profile.sub}`;
      await upsertUser({
        unionId,
        name: profile.name,
        email: profile.email,
        avatar: profile.picture,
        lastSignInAt: new Date(),
      });

      // 3. Sign a session token
      const token = await signSessionToken({
        unionId,
        clientId: env.googleClientId,
      });

      // 4. Set cookie
      const cookieOpts = getSessionCookieOptions(c.req.raw.headers);
      setCookie(c, Session.cookieName, token, {
        ...cookieOpts,
        maxAge: Session.maxAgeMs / 1000,
      });

      return c.json({ success: true });
    } catch (err) {
      console.error("[Google OAuth] Token login failed:", err);
      return c.json({ error: "Authentication failed" }, 500);
    }
  };
}
