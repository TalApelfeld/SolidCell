// Auth implementation with 'openid-client' v6
import dotenv from "dotenv";
dotenv.config({
  path: `.env.${process.env.NODE_ENV}`,
});
import * as oidc from "openid-client";
import type { Request, Response } from "express";
import jwt from "jsonwebtoken";

const {
  GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET,
  GOOGLE_REDIRECT_URI,
  JWT_SECRET = "dev",
  COOKIE_NAME = "appSession",
  NODE_ENV = "development",
  CLIENT_ORIGIN = "http://localhost:5173",
} = process.env;

let config: oidc.Configuration | null = null;

async function getConfig(): Promise<oidc.Configuration> {
  if (config) return config;

  // Google’s issuer identifier
  const issuer = new URL("https://accounts.google.com");

  // Discover metadata and create a client configuration
  config = await oidc.discovery(
    issuer,
    GOOGLE_CLIENT_ID!,
    GOOGLE_CLIENT_SECRET!
  );
  return config;
}

function setTempCookie(res: Response, name: string, value: string) {
  res.cookie(name, value, {
    httpOnly: true,
    secure: NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 10 * 60 * 1000, // 10 minutes
  });
}

function currentUrlFrom(req: Request): URL {
  // Works behind proxies too (Render, etc.)
  const proto = (req.headers["x-forwarded-proto"] as string) ?? req.protocol;
  const host = (req.headers["x-forwarded-host"] as string) ?? req.get("host");
  return new URL(req.originalUrl, `${proto}://${host}`);
}

export async function startGoogleAuth(_req: Request, res: Response) {
  const cfg = await getConfig();

  // PKCE + optional state
  const code_verifier = oidc.randomPKCECodeVerifier();
  const code_challenge = await oidc.calculatePKCECodeChallenge(code_verifier);
  const state = oidc.randomState(); // optional but recommended

  setTempCookie(res, "oauth_verifier", code_verifier);
  setTempCookie(res, "oauth_state", state);

  const redirect_uri = GOOGLE_REDIRECT_URI!;
  const scope = "openid email profile";

  const authUrl = oidc.buildAuthorizationUrl(cfg, {
    redirect_uri,
    scope,
    code_challenge,
    code_challenge_method: "S256",
    state,
  });

  res.redirect(authUrl.href);
}

export async function handleGoogleCallback(req: Request, res: Response) {
  const cfg = await getConfig();

  const stateCookie = req.cookies["oauth_state"];
  const verifierCookie = req.cookies["oauth_verifier"];
  if (!stateCookie || !verifierCookie) {
    return res.status(400).send("Missing PKCE/state cookies.");
  }

  let tokens: oidc.TokenEndpointResponse;

  try {
    // Pass the full callback URL and verify state + PKCE
    tokens = await oidc.authorizationCodeGrant(cfg, currentUrlFrom(req), {
      pkceCodeVerifier: verifierCookie,
      expectedState: stateCookie,
    });
  } catch (err) {
    console.error("Token exchange failed:", err);
    return res.status(401).send("Auth failed");
  }

  // Get the user’s profile from Google’s UserInfo endpoint using the access token
  // (openid-client exposes a generic protected resource fetch helper)
  const userInfoResp = await oidc.fetchProtectedResource(
    cfg,
    tokens.access_token!,
    new URL("https://openidconnect.googleapis.com/v1/userinfo"),
    "GET"
  );
  const userinfo = (await userInfoResp.json()) as {
    sub: string;
    email?: string;
    name?: string;
    picture?: string;
    email_verified?: boolean;
  };

  // Mint your own short-lived app session (HttpOnly cookie)
  const appJwt = jwt.sign(
    {
      sub: userinfo.sub,
      email: userinfo.email,
      name: userinfo.name,
      picture: userinfo.picture,
    },
    JWT_SECRET!,
    { expiresIn: "7d" } // adjust to your policy
  );

  res.cookie(COOKIE_NAME, appJwt, {
    httpOnly: true,
    secure: NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  // Clean temp cookies
  res.clearCookie("oauth_state");
  res.clearCookie("oauth_verifier");

  res.redirect(`${CLIENT_ORIGIN}`);
}
