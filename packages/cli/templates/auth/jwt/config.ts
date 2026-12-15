const isProduction = (process.env.NODE_ENV ?? "development") === "production";
const insecureDefault = "forgejs-dev-jwt-secret-please-change-in-production";
const jwtSecret = process.env.JWT_SECRET ?? insecureDefault;

if (isProduction && jwtSecret === insecureDefault) {
  throw new Error("JWT_SECRET must be set to a strong random value in production.");
}

export const authConfig = {
  isProduction,
  jwtSecret,
  /** Short-lived - sent in the response body, kept in memory on the client. */
  accessTokenTtl: process.env.JWT_ACCESS_TOKEN_TTL ?? "15m",
  /** Long-lived - only ever stored in the httpOnly refresh cookie below. */
  refreshTokenTtl: process.env.JWT_REFRESH_TOKEN_TTL ?? "7d",
  refreshCookieName: process.env.JWT_REFRESH_COOKIE_NAME ?? "forgejs_refresh_token",
  refreshCookieMaxAgeSec: Number(process.env.JWT_REFRESH_COOKIE_MAX_AGE_SEC ?? 60 * 60 * 24 * 7),
};
