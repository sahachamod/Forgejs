import Fastify from "fastify";
import { registerErrorHandler } from "./plugins/errorHandler.js";
import { registerContainer } from "./plugins/container.js";
import { registerQueue } from "./plugins/queue.js";
import { registerEvents } from "./plugins/events.js";
import { registerCache } from "./plugins/cache.js";
import { registerStorage } from "./plugins/storage.js";
import { registerSecurity } from "./plugins/security.js";
import { registerCors } from "./plugins/cors.js";
import { registerDocs } from "./plugins/docs.js";
import { registerMetrics } from "./plugins/metrics.js";
import { registerRoutes } from "./routes/index.js";
import { jobs } from "./app/Jobs/index.js";
import { registerListeners } from "./app/Listeners/index.js";
// forgejs:plugin-imports

export async function buildApp() {
  const fastify = Fastify({ logger: true });

  await registerErrorHandler(fastify);
  await registerContainer(fastify);
  await registerQueue(fastify, jobs);
  await registerEvents(fastify);
  registerListeners(fastify);
  await registerCache(fastify);
  await registerStorage(fastify);
  await registerSecurity(fastify);
  await registerCors(fastify);
  await registerDocs(fastify);
  await registerMetrics(fastify);
  // forgejs:plugins
  await registerRoutes(fastify);

  return fastify;
}
