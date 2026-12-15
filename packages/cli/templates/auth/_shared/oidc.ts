import * as client from "openid-client";

export const oidcConfig = {
  issuerUrl: process.env.OIDC_ISSUER_URL ?? "",
  clientId: process.env.OIDC_CLIENT_ID ?? "",
  clientSecret: process.env.OIDC_CLIENT_SECRET ?? "",
  redirectUri: process.env.OIDC_REDIRECT_URI ?? "http://localhost:4000/api/auth/oidc/callback",
  scopes: process.env.OIDC_SCOPES ?? "openid email profile",
  frontendUrl: process.env.FRONTEND_URL ?? "http://localhost:5173",
};

export function isOidcConfigured(): boolean {
  return Boolean(oidcConfig.issuerUrl && oidcConfig.clientId && oidcConfig.clientSecret);
}

let configurationPromise: Promise<client.Configuration> | undefined;

/**
 * Cached OIDC discovery - the provider's /.well-known/openid-configuration is only
 * fetched once per process, not on every login attempt.
 */
export function getOidcConfiguration(): Promise<client.Configuration> {
  if (!isOidcConfigured()) {
    throw new Error("OIDC is not configured - set OIDC_ISSUER_URL, OIDC_CLIENT_ID, and OIDC_CLIENT_SECRET.");
  }
  if (!configurationPromise) {
    configurationPromise = client.discovery(new URL(oidcConfig.issuerUrl), oidcConfig.clientId, oidcConfig.clientSecret);
  }
  return configurationPromise;
}
