import { register } from "node:module";
import { pathToFileURL } from "node:url";

/**
 * OpenTelemetry's HTTP instrumentation patches Node's built-in http/https modules
 * via a require() hook, which ESM's import statements never go through - this loader
 * hook is OTel's documented replacement for ESM. Without it, tracing.ts's instrumentation
 * silently patches nothing and no spans are ever produced. Loaded via `node --import` in
 * package.json's dev/start scripts, before the app itself loads.
 */
register("@opentelemetry/instrumentation/hook.mjs", pathToFileURL("./"));
