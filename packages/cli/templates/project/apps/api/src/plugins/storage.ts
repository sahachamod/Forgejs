import path from "node:path";
import fastifyStatic from "@fastify/static";
import type { FastifyInstance } from "fastify";

/** Serves storage/app at /storage/* - what Services/Storage.ts's url() points to. */
export async function registerStorage(fastify: FastifyInstance) {
  await fastify.register(fastifyStatic, {
    root: path.join(process.cwd(), "storage", "app"),
    prefix: "/storage/",
  });
}
