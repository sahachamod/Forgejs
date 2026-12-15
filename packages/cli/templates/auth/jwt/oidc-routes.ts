import * as client from "openid-client";
import { randomUUID } from "node:crypto";
import type { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import { getOidcConfiguration, isOidcConfigured, oidcConfig } from "../config/oidc.js";
import { createUser, findUserByEmail } from "../app/Models/User.js";
import { hashPassword } from "../app/Services/PasswordHasher.js";
import { UserRegistered } from "../app/Events/UserRegistered.js";
import { AuditLogger } from "../app/Services/AuditLogger.js";
import authController from "../app/Http/Controllers/Auth/AuthController.js";

const STATE_COOKIE = "forgejs_oidc_state";

interface OidcState {
  state: string;
  nonce: string;
  codeVerifier: string;
}

async function findOrCreateOidcUser(email: string, name: string | undefined, request: FastifyRequest) {
  let user = await findUserByEmail(email);
  if (!user) {
    // SSO-only accounts still need a password_hash row (the column is NOT NULL), but
    // nobody ever learns it - there's no "forgot password" flow for them, by design.
    // They can only ever sign in through the identity provider.
    const passwordHash = await hashPassword(`${randomUUID()}${randomUUID()}`);
    user = await createUser({ email, name, passwordHash });
    request.server.events.emit(new UserRegistered({ id: user.id, email: user.email, name: user.name, role: user.role }));
    AuditLogger.record({ actorId: user.id, actorEmail: user.email, action: "user.registered_via_oidc", ip: request.ip });
  }
  return user;
}

/**
 * SSO via OIDC - inert unless OIDC_ISSUER_URL/OIDC_CLIENT_ID/OIDC_CLIENT_SECRET are set.
 * Authorization Code flow with PKCE; state/nonce/verifier are round-tripped through a
 * short-lived httpOnly cookie rather than server-side storage, so this needs no session
 * store of its own even in the JWT strategy.
 */
export default async function oidcRoutes(fastify: FastifyInstance) {
  fastify.get("/oidc/login", async (request: FastifyRequest, reply: FastifyReply) => {
    if (!isOidcConfigured()) {
      return reply.code(503).send({ message: "SSO is not configured on this server." });
    }

    const config = await getOidcConfiguration();
    const codeVerifier = client.randomPKCECodeVerifier();
    const codeChallenge = await client.calculatePKCECodeChallenge(codeVerifier);
    const state = client.randomState();
    const nonce = client.randomNonce();

    const cookieValue: OidcState = { state, nonce, codeVerifier };
    reply.setCookie(STATE_COOKIE, JSON.stringify(cookieValue), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/api/auth/oidc",
      maxAge: 600,
    });

    const authorizationUrl = client.buildAuthorizationUrl(config, {
      redirect_uri: oidcConfig.redirectUri,
      scope: oidcConfig.scopes,
      code_challenge: codeChallenge,
      code_challenge_method: "S256",
      state,
      nonce,
    });

    return reply.redirect(authorizationUrl.href);
  });

  fastify.get("/oidc/callback", async (request: FastifyRequest, reply: FastifyReply) => {
    if (!isOidcConfigured()) {
      return reply.code(503).send({ message: "SSO is not configured on this server." });
    }

    const raw = request.cookies[STATE_COOKIE];
    reply.clearCookie(STATE_COOKIE, { path: "/api/auth/oidc" });
    if (!raw) {
      return reply.code(400).send({ message: "Missing or expired SSO login state - try signing in again." });
    }

    let saved: OidcState;
    try {
      saved = JSON.parse(raw);
    } catch {
      return reply.code(400).send({ message: "Invalid SSO login state." });
    }

    const config = await getOidcConfiguration();
    // Built from the configured redirect URI's own origin, not the request's Host header,
    // so a spoofed Host can't redirect the token exchange anywhere else.
    const currentUrl = new URL(request.url, new URL(oidcConfig.redirectUri).origin);

    let tokens;
    try {
      tokens = await client.authorizationCodeGrant(config, currentUrl, {
        pkceCodeVerifier: saved.codeVerifier,
        expectedState: saved.state,
        expectedNonce: saved.nonce,
      });
    } catch (error) {
      request.log.warn({ err: error }, "OIDC callback failed");
      return reply.code(401).send({ message: "SSO sign-in failed." });
    }

    const claims = tokens.claims();
    const email = claims?.email;
    if (!email || typeof email !== "string") {
      return reply.code(400).send({ message: "Identity provider did not return an email claim." });
    }

    const user = await findOrCreateOidcUser(email, typeof claims?.name === "string" ? claims.name : undefined, request);
    AuditLogger.record({ actorId: user.id, actorEmail: user.email, action: "user.login_via_oidc", ip: request.ip });

    // Land back on the SignIn page specifically (not the bare frontend root) - that's
    // where completeSsoLogin() picks the access token out of the URL fragment.
    return authController.completeOidcLogin(user, reply, `${oidcConfig.frontendUrl}/sign-in`);
  });
}
