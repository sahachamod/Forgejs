import fs from "fs-extra";
import path from "node:path";
import prompts from "prompts";
import { Command } from "commander";
import { log } from "../utils/logger.js";
import { apiSrcDir, findProjectRoot, apiDir } from "../utils/project.js";

type AnalyticsProvider = "posthog" | "mixpanel" | "custom";

const ANALYTICS_SERVICE = (provider: AnalyticsProvider) => {
  const initImpl: Record<AnalyticsProvider, string> = {
    posthog: `    const { PostHog } = await import("posthog-node");
    Analytics.client = new PostHog(process.env.POSTHOG_API_KEY ?? "", {
      host: process.env.POSTHOG_HOST ?? "https://us.i.posthog.com",
    });`,
    mixpanel: `    const Mixpanel = await import("mixpanel");
    Analytics.client = Mixpanel.default.init(process.env.MIXPANEL_TOKEN ?? "");`,
    custom: `    Analytics.client = { capture: () => {}, identify: () => {}, shutdown: () => Promise.resolve() };`,
  };

  const trackImpl: Record<AnalyticsProvider, string> = {
    posthog: `    (Analytics.client as any).capture({ distinctId: userId, event, properties });`,
    mixpanel: `    (Analytics.client as any).track(event, { distinct_id: userId, ...properties });`,
    custom: `    console.log(JSON.stringify({ event, userId, properties, timestamp: new Date().toISOString() }));`,
  };

  const identifyImpl: Record<AnalyticsProvider, string> = {
    posthog: `    (Analytics.client as any).identify({ distinctId: userId, properties: traits });`,
    mixpanel: `    (Analytics.client as any).people.set(userId, traits);`,
    custom: `    console.log(JSON.stringify({ type: "identify", userId, traits, timestamp: new Date().toISOString() }));`,
  };

  return `let initialized = false;

export class Analytics {
  static client: unknown = null;

  static async init(): Promise<void> {
    if (initialized) return;
${initImpl[provider]}
    initialized = true;
  }

  static track(event: string, userId: string, properties: Record<string, unknown> = {}): void {
    if (!initialized) return;
${trackImpl[provider]}
  }

  static identify(userId: string, traits: Record<string, unknown> = {}): void {
    if (!initialized) return;
${identifyImpl[provider]}
  }

  static async shutdown(): Promise<void> {
    if (!initialized) return;
    try { await (Analytics.client as any)?.shutdown?.(); } catch {}
  }
}
`;
};

const ANALYTICS_MIDDLEWARE = `import type { FastifyRequest, FastifyReply } from "fastify";
import { Analytics } from "../../Services/Analytics.js";

export async function analyticsMiddleware(request: FastifyRequest, _reply: FastifyReply) {
  const userId = (request as Record<string, any>).user?.id ?? request.ip;
  Analytics.track("api.request", userId, {
    method: request.method,
    url: request.url,
    userAgent: request.headers["user-agent"],
  });
}
`;

const REACT_ANALYTICS = `const POSTHOG_KEY = import.meta.env.VITE_POSTHOG_KEY ?? "";
const POSTHOG_HOST = import.meta.env.VITE_POSTHOG_HOST ?? "https://us.i.posthog.com";

let posthog: any = null;

export async function initAnalytics() {
  if (!POSTHOG_KEY) return;
  try {
    const mod = await import("posthog-js");
    posthog = mod.default;
    posthog.init(POSTHOG_KEY, { api_host: POSTHOG_HOST, capture_pageview: true });
  } catch {}
}

export function track(event: string, properties?: Record<string, unknown>) {
  posthog?.capture(event, properties);
}

export function identify(userId: string, traits?: Record<string, unknown>) {
  posthog?.identify(userId, traits);
}
`;

const ENV_VARS: Record<AnalyticsProvider, string> = {
  posthog: `
# ── Analytics (PostHog) ─────────────────────────────────────────────
# POSTHOG_API_KEY=phc_xxxxxxxxxxxx
# POSTHOG_HOST=https://us.i.posthog.com
`,
  mixpanel: `
# ── Analytics (Mixpanel) ────────────────────────────────────────────
# MIXPANEL_TOKEN=xxxxxxxxxxxx
`,
  custom: `
# ── Analytics ───────────────────────────────────────────────────────
# ANALYTICS_ENABLED=true
`,
};

const PACKAGES: Record<AnalyticsProvider, Record<string, string>> = {
  posthog: { "posthog-node": "^4.0.0" },
  mixpanel: { mixpanel: "^0.18.0" },
  custom: {},
};

export function registerAnalyticsCommand(program: Command) {
  program
    .command("analytics:init")
    .description("Add event tracking (PostHog, Mixpanel, or custom JSON logging)")
    .option("--provider <provider>", "Analytics provider: posthog | mixpanel | custom")
    .action(async (opts: { provider?: string }) => {
      const root = findProjectRoot(process.cwd());
      const srcDir = apiSrcDir(root);
      const apiRoot = apiDir(root);

      const servicePath = path.join(srcDir, "app", "Services", "Analytics.ts");
      if (await fs.pathExists(servicePath)) {
        log.warn("Analytics already initialized (Services/Analytics.ts exists).");
        return;
      }

      const providers: AnalyticsProvider[] = ["posthog", "mixpanel", "custom"];
      let provider: AnalyticsProvider;

      if (opts.provider) {
        if (!providers.includes(opts.provider as AnalyticsProvider)) {
          log.error(`Unknown provider "${opts.provider}". Choose: ${providers.join(", ")}`);
          process.exitCode = 1;
          return;
        }
        provider = opts.provider as AnalyticsProvider;
      } else if (process.stdin.isTTY) {
        const answer = await prompts({
          type: "select",
          name: "provider",
          message: "Which analytics provider?",
          choices: [
            { title: "PostHog (recommended — open source)", value: "posthog" },
            { title: "Mixpanel", value: "mixpanel" },
            { title: "Custom (JSON stdout)", value: "custom" },
          ],
        });
        if (!answer.provider) return;
        provider = answer.provider as AnalyticsProvider;
      } else {
        provider = "posthog";
      }

      await fs.ensureDir(path.dirname(servicePath));
      await fs.writeFile(servicePath, ANALYTICS_SERVICE(provider), "utf8");
      log.success(`Created apps/api/src/app/Services/Analytics.ts (${provider})`);

      const middlewarePath = path.join(srcDir, "app", "Http", "Middleware", "AnalyticsMiddleware.ts");
      await fs.ensureDir(path.dirname(middlewarePath));
      await fs.writeFile(middlewarePath, ANALYTICS_MIDDLEWARE, "utf8");
      log.success("Created AnalyticsMiddleware.ts");

      const webDir = path.join(root, "apps", "web");
      if (await fs.pathExists(webDir) && provider === "posthog") {
        const clientPath = path.join(webDir, "src", "lib", "analytics.ts");
        await fs.ensureDir(path.dirname(clientPath));
        await fs.writeFile(clientPath, REACT_ANALYTICS, "utf8");
        log.success("Created apps/web/src/lib/analytics.ts");

        const webPkgPath = path.join(webDir, "package.json");
        if (await fs.pathExists(webPkgPath)) {
          const pkg = await fs.readJSON(webPkgPath);
          pkg.dependencies = { ...pkg.dependencies, "posthog-js": "^1.160.0" };
          await fs.writeJSON(webPkgPath, pkg, { spaces: 2 });
        }
      }

      if (Object.keys(PACKAGES[provider]).length) {
        const pkgPath = path.join(apiRoot, "package.json");
        if (await fs.pathExists(pkgPath)) {
          const pkg = await fs.readJSON(pkgPath);
          pkg.dependencies = { ...pkg.dependencies, ...PACKAGES[provider] };
          await fs.writeJSON(pkgPath, pkg, { spaces: 2 });
          log.success(`Added ${Object.keys(PACKAGES[provider]).join(", ")} to package.json`);
        }
      }

      const envPath = path.join(apiRoot, "env.example");
      if (await fs.pathExists(envPath)) {
        const existing = await fs.readFile(envPath, "utf8");
        if (!existing.includes("POSTHOG") && !existing.includes("MIXPANEL") && !existing.includes("ANALYTICS")) {
          await fs.appendFile(envPath, ENV_VARS[provider]);
        }
      }

      log.title(`Analytics initialized with ${provider}!`);
      console.log("  Usage:");
      console.log('    import { Analytics } from "../app/Services/Analytics.js";');
      console.log("    await Analytics.init();");
      console.log('    Analytics.track("user.signup", userId, { plan: "pro" });');
      console.log('    Analytics.identify(userId, { email, name });');
    });
}
