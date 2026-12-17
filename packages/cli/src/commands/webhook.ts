import fs from "fs-extra";
import path from "node:path";
import { Command } from "commander";
import { log } from "../utils/logger.js";
import { apiSrcDir, findProjectRoot } from "../utils/project.js";

const WEBHOOK_SERVICE = `import { createHmac, timingSafeEqual } from "node:crypto";

export interface WebhookPayload {
  event: string;
  data: unknown;
  timestamp: string;
  id: string;
}

export class WebhookSender {
  static async send(url: string, payload: WebhookPayload, secret: string): Promise<{ ok: boolean; status: number }> {
    const body = JSON.stringify(payload);
    const signature = createHmac("sha256", secret).update(body).digest("hex");

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Webhook-Signature": \`sha256=\${signature}\`,
        "X-Webhook-Id": payload.id,
        "X-Webhook-Timestamp": payload.timestamp,
      },
      body,
      signal: AbortSignal.timeout(10_000),
    });

    return { ok: response.ok, status: response.status };
  }

  static async sendWithRetry(
    url: string,
    payload: WebhookPayload,
    secret: string,
    maxRetries = 3
  ): Promise<{ ok: boolean; attempts: number }> {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const result = await WebhookSender.send(url, payload, secret);
        if (result.ok) return { ok: true, attempts: attempt };
        if (result.status >= 400 && result.status < 500) return { ok: false, attempts: attempt };
      } catch {}
      if (attempt < maxRetries) {
        await new Promise((r) => setTimeout(r, Math.pow(2, attempt) * 1000));
      }
    }
    return { ok: false, attempts: maxRetries };
  }
}

export class WebhookVerifier {
  static verify(payload: string, signature: string, secret: string): boolean {
    const expected = \`sha256=\${createHmac("sha256", secret).update(payload).digest("hex")}\`;
    try {
      return timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
    } catch {
      return false;
    }
  }
}
`;

const WEBHOOK_ROUTE = `import type { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import { WebhookVerifier } from "../app/Services/Webhook.js";

export default async function webhookReceiverRoutes(fastify: FastifyInstance) {
  fastify.post("/api/webhooks/:source", async (request: FastifyRequest, reply: FastifyReply) => {
    const { source } = request.params as { source: string };
    const signature = request.headers["x-webhook-signature"] as string;
    const body = JSON.stringify(request.body);

    // Look up the webhook secret for this source
    const secret = process.env[\`WEBHOOK_SECRET_\${source.toUpperCase()}\`];
    if (!secret) {
      return reply.code(404).send({ error: "Unknown webhook source" });
    }

    if (signature && !WebhookVerifier.verify(body, signature, secret)) {
      return reply.code(401).send({ error: "Invalid signature" });
    }

    const payload = request.body as { event?: string; data?: unknown };
    fastify.log.info({ source, event: payload.event }, "Webhook received");

    // TODO: Process the webhook event
    // switch (payload.event) {
    //   case "order.created": handleOrderCreated(payload.data); break;
    // }

    return reply.code(200).send({ received: true });
  });
}
`;

export function registerWebhookCommand(program: Command) {
  program
    .command("webhook:init")
    .description("Add webhook sender (HMAC-signed with retry) and receiver with signature verification")
    .action(async () => {
      const root = findProjectRoot(process.cwd());
      const srcDir = apiSrcDir(root);

      const servicePath = path.join(srcDir, "app", "Services", "Webhook.ts");
      if (await fs.pathExists(servicePath)) {
        log.warn("Webhooks already initialized (Services/Webhook.ts exists).");
        return;
      }

      await fs.ensureDir(path.dirname(servicePath));
      await fs.writeFile(servicePath, WEBHOOK_SERVICE, "utf8");
      log.success("Created apps/api/src/app/Services/Webhook.ts");

      const routePath = path.join(srcDir, "routes", "webhooks.ts");
      await fs.writeFile(routePath, WEBHOOK_ROUTE, "utf8");
      log.success("Created apps/api/src/routes/webhooks.ts");

      log.title("Webhooks initialized!");
      console.log("  Sender:   apps/api/src/app/Services/Webhook.ts");
      console.log("  Receiver: apps/api/src/routes/webhooks.ts");
      console.log("");
      console.log("  Send a webhook:");
      console.log('    import { WebhookSender } from "../app/Services/Webhook.js";');
      console.log('    await WebhookSender.sendWithRetry(url, {');
      console.log('      event: "order.created",');
      console.log("      data: order,");
      console.log("      timestamp: new Date().toISOString(),");
      console.log('      id: crypto.randomUUID(),');
      console.log('    }, secret);');
      console.log("");
      console.log("  Receive webhooks at: POST /api/webhooks/:source");
      console.log("  Set WEBHOOK_SECRET_GITHUB, WEBHOOK_SECRET_STRIPE, etc. in .env");
    });
}
