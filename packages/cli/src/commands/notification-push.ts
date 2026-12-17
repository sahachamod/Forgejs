import fs from "fs-extra";
import path from "node:path";
import { Command } from "commander";
import { log } from "../utils/logger.js";
import { apiSrcDir, findProjectRoot, apiDir } from "../utils/project.js";

const WEB_PUSH_SERVICE = `import webPush from "web-push";

const VAPID_PUBLIC = process.env.VAPID_PUBLIC_KEY ?? "";
const VAPID_PRIVATE = process.env.VAPID_PRIVATE_KEY ?? "";
const VAPID_SUBJECT = process.env.VAPID_SUBJECT ?? "mailto:admin@example.com";

if (VAPID_PUBLIC && VAPID_PRIVATE) {
  webPush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC, VAPID_PRIVATE);
}

export interface PushSubscription {
  endpoint: string;
  keys: { p256dh: string; auth: string };
}

export class WebPushService {
  static async send(subscription: PushSubscription, payload: { title: string; body: string; icon?: string; url?: string }): Promise<boolean> {
    try {
      await webPush.sendNotification(subscription, JSON.stringify(payload));
      return true;
    } catch (err) {
      const statusCode = (err as { statusCode?: number }).statusCode;
      if (statusCode === 410 || statusCode === 404) {
        // Subscription expired — remove it from your database
        return false;
      }
      throw err;
    }
  }

  static async broadcast(subscriptions: PushSubscription[], payload: { title: string; body: string; icon?: string; url?: string }): Promise<{ sent: number; failed: number }> {
    let sent = 0;
    let failed = 0;
    for (const sub of subscriptions) {
      const ok = await WebPushService.send(sub, payload);
      if (ok) sent++;
      else failed++;
    }
    return { sent, failed };
  }

  static generateVapidKeys(): { publicKey: string; privateKey: string } {
    return webPush.generateVAPIDKeys();
  }
}
`;

const PUSH_ROUTES = `import type { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import { WebPushService, type PushSubscription } from "../app/Services/WebPush.js";

export default async function webPushRoutes(fastify: FastifyInstance) {
  // Subscribe a client
  fastify.post("/api/push/subscribe", async (request: FastifyRequest, reply: FastifyReply) => {
    const subscription = request.body as PushSubscription;
    // TODO: Save subscription to your database
    fastify.log.info({ endpoint: subscription.endpoint.slice(0, 50) }, "Push subscription registered");
    return reply.send({ subscribed: true });
  });

  // Send a test notification
  fastify.post("/api/push/test", async (request: FastifyRequest, reply: FastifyReply) => {
    const { subscription, title, body } = request.body as {
      subscription: PushSubscription;
      title: string;
      body: string;
    };
    const ok = await WebPushService.send(subscription, { title, body });
    return reply.send({ sent: ok });
  });

  // Get VAPID public key (for clients)
  fastify.get("/api/push/vapid-key", async (_request: FastifyRequest, reply: FastifyReply) => {
    return reply.send({ publicKey: process.env.VAPID_PUBLIC_KEY ?? "" });
  });
}
`;

const ENV_VARS = `
# ── Web Push (VAPID) ───────────────────────────────────────────────
# Generate: npx web-push generate-vapid-keys
# VAPID_PUBLIC_KEY=
# VAPID_PRIVATE_KEY=
# VAPID_SUBJECT=mailto:admin@example.com
`;

export function registerNotificationPushCommand(program: Command) {
  program
    .command("notification:push")
    .description("Add web push notifications via VAPID/web-push")
    .action(async () => {
      const root = findProjectRoot(process.cwd());
      const srcDir = apiSrcDir(root);
      const apiRoot = apiDir(root);

      const servicePath = path.join(srcDir, "app", "Services", "WebPush.ts");
      if (await fs.pathExists(servicePath)) {
        log.warn("Web push already initialized.");
        return;
      }

      await fs.ensureDir(path.dirname(servicePath));
      await fs.writeFile(servicePath, WEB_PUSH_SERVICE, "utf8");
      log.success("Created apps/api/src/app/Services/WebPush.ts");

      const routePath = path.join(srcDir, "routes", "web-push.ts");
      await fs.writeFile(routePath, PUSH_ROUTES, "utf8");
      log.success("Created apps/api/src/routes/web-push.ts");

      const pkgPath = path.join(apiRoot, "package.json");
      if (await fs.pathExists(pkgPath)) {
        const pkg = await fs.readJSON(pkgPath);
        pkg.dependencies = { ...pkg.dependencies, "web-push": "^3.6.0" };
        await fs.writeJSON(pkgPath, pkg, { spaces: 2 });
        log.success("Added web-push to package.json");
      }

      const envPath = path.join(apiRoot, "env.example");
      if (await fs.pathExists(envPath)) {
        const existing = await fs.readFile(envPath, "utf8");
        if (!existing.includes("VAPID")) {
          await fs.appendFile(envPath, ENV_VARS);
        }
      }

      log.title("Web push notifications initialized!");
      console.log("  Generate VAPID keys: npx web-push generate-vapid-keys");
      console.log("  Subscribe: POST /api/push/subscribe { endpoint, keys }");
      console.log("  Test:      POST /api/push/test { subscription, title, body }");
      console.log("  VAPID key: GET /api/push/vapid-key");
    });
}
