import * as Sentry from "@sentry/node";

/**
 * Inert unless SENTRY_DSN is set - Sentry's SDK no-ops every call when it wasn't
 * given a DSN, so this is safe to import and call unconditionally. Call once, as
 * early as possible (see server.ts), before the error handler needs it.
 */
export function initSentry(): void {
  Sentry.init({
    dsn: process.env.SENTRY_DSN,
    environment: process.env.NODE_ENV ?? "development",
    tracesSampleRate: Number(process.env.SENTRY_TRACES_SAMPLE_RATE ?? 0),
  });
}

export { Sentry };
