import fs from "fs-extra";
import path from "node:path";
import { Command } from "commander";
import { log } from "../utils/logger.js";
import { apiSrcDir, findProjectRoot } from "../utils/project.js";

const SSE_PLUGIN = `import type { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";

interface SSEClient {
  id: string;
  reply: FastifyReply;
  channels: Set<string>;
}

const clients = new Map<string, SSEClient>();

export function broadcast(channel: string, event: string, data: unknown): void {
  const payload = \`event: \${event}\\ndata: \${JSON.stringify(data)}\\n\\n\`;
  for (const client of clients.values()) {
    if (client.channels.has(channel) || client.channels.has("*")) {
      client.reply.raw.write(payload);
    }
  }
}

export default async function sseRoutes(fastify: FastifyInstance) {
  fastify.get("/api/events/:channel", async (request: FastifyRequest, reply: FastifyReply) => {
    const { channel } = request.params as { channel: string };
    const clientId = crypto.randomUUID();

    reply.raw.writeHead(200, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    });

    reply.raw.write(\`event: connected\\ndata: {"clientId":"\${clientId}"}\\n\\n\`);

    const client: SSEClient = { id: clientId, reply, channels: new Set([channel]) };
    clients.set(clientId, client);

    const heartbeat = setInterval(() => {
      reply.raw.write(": heartbeat\\n\\n");
    }, 30_000);

    request.raw.on("close", () => {
      clearInterval(heartbeat);
      clients.delete(clientId);
      fastify.log.info({ clientId, channel }, "SSE client disconnected");
    });

    fastify.log.info({ clientId, channel }, "SSE client connected");
  });

  fastify.post("/api/events/:channel/publish", async (request: FastifyRequest, reply: FastifyReply) => {
    const { channel } = request.params as { channel: string };
    const { event, data } = request.body as { event: string; data: unknown };
    broadcast(channel, event, data);
    return reply.send({ published: true, channel, listeners: [...clients.values()].filter((c) => c.channels.has(channel)).length });
  });
}
`;

const SSE_REACT_HOOK = `import { useEffect, useRef, useState, useCallback } from "react";

interface SSEOptions {
  channel: string;
  onMessage?: (event: string, data: unknown) => void;
  baseUrl?: string;
}

export function useSSE({ channel, onMessage, baseUrl }: SSEOptions) {
  const [connected, setConnected] = useState(false);
  const [lastEvent, setLastEvent] = useState<{ event: string; data: unknown } | null>(null);
  const sourceRef = useRef<EventSource | null>(null);

  const connect = useCallback(() => {
    const url = \`\${baseUrl ?? ""}/api/events/\${channel}\`;
    const source = new EventSource(url);
    sourceRef.current = source;

    source.addEventListener("connected", () => setConnected(true));
    source.onmessage = (e) => {
      try {
        const data = JSON.parse(e.data);
        setLastEvent({ event: "message", data });
        onMessage?.("message", data);
      } catch {}
    };
    source.onerror = () => setConnected(false);
  }, [channel, baseUrl, onMessage]);

  useEffect(() => {
    connect();
    return () => sourceRef.current?.close();
  }, [connect]);

  return { connected, lastEvent };
}
`;

export function registerRealtimeCommand(program: Command) {
  program
    .command("realtime:init")
    .description("Add Server-Sent Events for lightweight real-time updates")
    .action(async () => {
      const root = findProjectRoot(process.cwd());
      const srcDir = apiSrcDir(root);

      const ssePath = path.join(srcDir, "plugins", "sse.ts");
      if (await fs.pathExists(ssePath)) {
        log.warn("SSE already initialized.");
        return;
      }

      await fs.ensureDir(path.dirname(ssePath));
      await fs.writeFile(ssePath, SSE_PLUGIN, "utf8");
      log.success("Created apps/api/src/plugins/sse.ts");

      const webDir = path.join(root, "apps", "web");
      if (await fs.pathExists(webDir)) {
        const hookPath = path.join(webDir, "src", "hooks", "useSSE.ts");
        await fs.ensureDir(path.dirname(hookPath));
        await fs.writeFile(hookPath, SSE_REACT_HOOK, "utf8");
        log.success("Created apps/web/src/hooks/useSSE.ts");
      }

      log.title("Server-Sent Events initialized!");
      console.log("  Subscribe: GET /api/events/:channel");
      console.log("  Publish:   POST /api/events/:channel/publish { event, data }");
      console.log("");
      console.log("  Server-side broadcast:");
      console.log('    import { broadcast } from "./plugins/sse.js";');
      console.log('    broadcast("orders", "order.created", { id: 123 });');
      console.log("");
      console.log("  React hook:");
      console.log('    const { connected, lastEvent } = useSSE({ channel: "orders" });');
    });
}
