import fs from "fs-extra";
import path from "node:path";
import { Command } from "commander";
import { log } from "../utils/logger.js";
import { apiSrcDir, findProjectRoot, apiDir } from "../utils/project.js";

const STRIPE_SERVICE = `import Stripe from "stripe";

let stripeInstance: Stripe | null = null;

export function getStripe(): Stripe {
  if (!stripeInstance) {
    const key = process.env.STRIPE_SECRET_KEY;
    if (!key) throw new Error("STRIPE_SECRET_KEY is not set");
    stripeInstance = new Stripe(key, { apiVersion: "2024-12-18.acacia" });
  }
  return stripeInstance;
}

export class StripeService {
  static async createCustomer(email: string, name?: string): Promise<Stripe.Customer> {
    return getStripe().customers.create({ email, name });
  }

  static async createCheckoutSession(params: {
    customerId: string;
    priceId: string;
    successUrl: string;
    cancelUrl: string;
    mode?: "subscription" | "payment";
  }): Promise<Stripe.Checkout.Session> {
    return getStripe().checkout.sessions.create({
      customer: params.customerId,
      line_items: [{ price: params.priceId, quantity: 1 }],
      mode: params.mode ?? "subscription",
      success_url: params.successUrl,
      cancel_url: params.cancelUrl,
    });
  }

  static async createPortalSession(customerId: string, returnUrl: string): Promise<Stripe.BillingPortal.Session> {
    return getStripe().billingPortal.sessions.create({
      customer: customerId,
      return_url: returnUrl,
    });
  }

  static async getSubscription(subscriptionId: string): Promise<Stripe.Subscription> {
    return getStripe().subscriptions.retrieve(subscriptionId);
  }

  static async cancelSubscription(subscriptionId: string): Promise<Stripe.Subscription> {
    return getStripe().subscriptions.cancel(subscriptionId);
  }

  static async constructWebhookEvent(payload: string | Buffer, signature: string): Promise<Stripe.Event> {
    const secret = process.env.STRIPE_WEBHOOK_SECRET;
    if (!secret) throw new Error("STRIPE_WEBHOOK_SECRET is not set");
    return getStripe().webhooks.constructEvent(payload, signature, secret);
  }
}
`;

const STRIPE_WEBHOOK_ROUTE = `import type { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import { StripeService } from "../app/Services/Stripe.js";

export default async function stripeWebhookRoutes(fastify: FastifyInstance) {
  fastify.post(
    "/api/stripe/webhook",
    {
      config: { rawBody: true },
    },
    async (request: FastifyRequest, reply: FastifyReply) => {
      const signature = request.headers["stripe-signature"] as string;
      if (!signature) {
        return reply.code(400).send({ error: "Missing stripe-signature header" });
      }

      try {
        const event = await StripeService.constructWebhookEvent(
          request.rawBody as string,
          signature
        );

        switch (event.type) {
          case "checkout.session.completed": {
            const session = event.data.object;
            fastify.log.info({ sessionId: session.id }, "Checkout completed");
            // TODO: Provision access, update user subscription status
            break;
          }
          case "customer.subscription.updated": {
            const subscription = event.data.object;
            fastify.log.info({ subId: subscription.id, status: subscription.status }, "Subscription updated");
            // TODO: Update subscription status in your database
            break;
          }
          case "customer.subscription.deleted": {
            const subscription = event.data.object;
            fastify.log.info({ subId: subscription.id }, "Subscription cancelled");
            // TODO: Revoke access
            break;
          }
          case "invoice.payment_failed": {
            const invoice = event.data.object;
            fastify.log.warn({ invoiceId: invoice.id }, "Payment failed");
            // TODO: Notify user, handle dunning
            break;
          }
          default:
            fastify.log.info({ type: event.type }, "Unhandled Stripe event");
        }

        return reply.code(200).send({ received: true });
      } catch (err) {
        fastify.log.error(err, "Stripe webhook verification failed");
        return reply.code(400).send({ error: "Webhook verification failed" });
      }
    }
  );
}
`;

const STRIPE_API_ROUTES = `import type { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import { StripeService } from "../app/Services/Stripe.js";

export default async function stripeRoutes(fastify: FastifyInstance) {
  // Create a checkout session
  fastify.post("/api/stripe/checkout", async (request: FastifyRequest, reply: FastifyReply) => {
    const { priceId, customerId } = request.body as { priceId: string; customerId: string };
    const baseUrl = process.env.APP_URL ?? "http://localhost:5173";
    const session = await StripeService.createCheckoutSession({
      customerId,
      priceId,
      successUrl: \`\${baseUrl}/billing?success=true\`,
      cancelUrl: \`\${baseUrl}/billing?cancelled=true\`,
    });
    return reply.send({ url: session.url });
  });

  // Create a customer portal session
  fastify.post("/api/stripe/portal", async (request: FastifyRequest, reply: FastifyReply) => {
    const { customerId } = request.body as { customerId: string };
    const baseUrl = process.env.APP_URL ?? "http://localhost:5173";
    const session = await StripeService.createPortalSession(customerId, \`\${baseUrl}/billing\`);
    return reply.send({ url: session.url });
  });
}
`;

const ENV_VARS = `
# ── Stripe ──────────────────────────────────────────────────────────
STRIPE_SECRET_KEY=sk_test_xxxxxxxxxxxx
STRIPE_WEBHOOK_SECRET=whsec_xxxxxxxxxxxx
STRIPE_PUBLISHABLE_KEY=pk_test_xxxxxxxxxxxx
# APP_URL=http://localhost:5173
`;

export function registerStripeCommand(program: Command) {
  program
    .command("stripe:init")
    .description("Add Stripe payments, subscriptions, webhooks, and customer portal")
    .action(async () => {
      const root = findProjectRoot(process.cwd());
      const srcDir = apiSrcDir(root);
      const apiRoot = apiDir(root);

      const servicePath = path.join(srcDir, "app", "Services", "Stripe.ts");
      if (await fs.pathExists(servicePath)) {
        log.warn("Stripe already initialized (Services/Stripe.ts exists).");
        return;
      }

      await fs.ensureDir(path.dirname(servicePath));
      await fs.writeFile(servicePath, STRIPE_SERVICE, "utf8");
      log.success("Created apps/api/src/app/Services/Stripe.ts");

      const webhookPath = path.join(srcDir, "routes", "stripe-webhook.ts");
      await fs.writeFile(webhookPath, STRIPE_WEBHOOK_ROUTE, "utf8");
      log.success("Created apps/api/src/routes/stripe-webhook.ts");

      const routesPath = path.join(srcDir, "routes", "stripe.ts");
      await fs.writeFile(routesPath, STRIPE_API_ROUTES, "utf8");
      log.success("Created apps/api/src/routes/stripe.ts");

      const pkgPath = path.join(apiRoot, "package.json");
      if (await fs.pathExists(pkgPath)) {
        const pkg = await fs.readJSON(pkgPath);
        pkg.dependencies = { ...pkg.dependencies, stripe: "^17.0.0" };
        await fs.writeJSON(pkgPath, pkg, { spaces: 2 });
        log.success("Added stripe to apps/api/package.json");
      }

      const envPath = path.join(apiRoot, "env.example");
      if (await fs.pathExists(envPath)) {
        const existing = await fs.readFile(envPath, "utf8");
        if (!existing.includes("STRIPE_SECRET_KEY")) {
          await fs.appendFile(envPath, ENV_VARS);
        }
      }
      const envFile = path.join(apiRoot, ".env");
      if (await fs.pathExists(envFile)) {
        const existing = await fs.readFile(envFile, "utf8");
        if (!existing.includes("STRIPE_SECRET_KEY")) {
          await fs.appendFile(envFile, ENV_VARS);
        }
      }

      log.title("Stripe initialized!");
      console.log("  Service:   apps/api/src/app/Services/Stripe.ts");
      console.log("  Routes:    apps/api/src/routes/stripe.ts");
      console.log("  Webhooks:  apps/api/src/routes/stripe-webhook.ts");
      console.log("");
      console.log("  Next steps:");
      console.log("  1. npm install");
      console.log("  2. Set STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET in .env");
      console.log("  3. Register routes in your app bootstrap");
      console.log("  4. Run: stripe listen --forward-to localhost:4000/api/stripe/webhook");
      console.log("");
      console.log("  Checkout:  POST /api/stripe/checkout { priceId, customerId }");
      console.log("  Portal:    POST /api/stripe/portal { customerId }");
      console.log("  Webhook:   POST /api/stripe/webhook (auto-verified)");
    });
}
