import client from "prom-client";
import type { FastifyInstance } from "fastify";

const register = new client.Registry();
client.collectDefaultMetrics({ register });

const httpRequestDuration = new client.Histogram({
  name: "http_request_duration_seconds",
  help: "HTTP request duration in seconds",
  labelNames: ["method", "route", "status_code"],
  buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5],
  registers: [register],
});

/**
 * Prometheus-format metrics at GET /metrics (not under /api - this is for a scraper,
 * not an API client). Point a Prometheus server's scrape_configs at it, or hit it
 * directly to sanity-check request latency without a dashboard.
 */
export async function registerMetrics(fastify: FastifyInstance) {
  fastify.addHook("onResponse", (request, reply, done) => {
    const route = request.routeOptions?.url ?? request.url;
    httpRequestDuration.observe(
      { method: request.method, route, status_code: reply.statusCode },
      reply.elapsedTime / 1000
    );
    done();
  });

  fastify.get("/metrics", async (_request, reply) => {
    reply.header("Content-Type", register.contentType);
    return register.metrics();
  });
}
