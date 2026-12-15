const isProduction = (process.env.NODE_ENV ?? "development") === "production";
const insecureDefault = "forgejs-dev-session-secret-please-change-in-production";
const sessionSecret = process.env.SESSION_SECRET ?? insecureDefault;

if (isProduction && sessionSecret === insecureDefault) {
  throw new Error("SESSION_SECRET must be set to a strong random value in production.");
}

export const authConfig = {
  isProduction,
  sessionSecret,
  /** Session cookie lifetime in ms. Resets on activity because `rolling` is enabled. */
  sessionMaxAgeMs: Number(process.env.SESSION_MAX_AGE_MS ?? 1000 * 60 * 60 * 2),
};
