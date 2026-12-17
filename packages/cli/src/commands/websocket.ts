import fs from "fs-extra";
import path from "node:path";
import { Command } from "commander";
import { log } from "../utils/logger.js";
import { apiSrcDir, findProjectRoot, apiDir } from "../utils/project.js";

const WS_PLUGIN = `import type { FastifyInstance } from "fastify";
import websocket from "@fastify/websocket";

export default async function wsPlugin(fastify: FastifyInstance) {
  await fastify.register(websocket);

  fastify.get("/ws", { websocket: true }, (socket, request) => {
    fastify.log.info("WebSocket client connected");

    socket.on("message", (raw: Buffer) => {
      try {
        const data = JSON.parse(raw.toString());
        // broadcast to all connected clients
        for (const client of fastify.websocketServer.clients) {
          if (client.readyState === 1) {
            client.send(JSON.stringify({
              ...data,
              timestamp: new Date().toISOString(),
            }));
          }
        }
      } catch {
        socket.send(JSON.stringify({ error: "Invalid JSON" }));
      }
    });

    socket.on("close", () => {
      fastify.log.info("WebSocket client disconnected");
    });

    socket.send(JSON.stringify({ status: "connected", timestamp: new Date().toISOString() }));
  });
}
`;

const WS_CLIENT_HOOK = `import { useEffect, useRef, useState, useCallback } from "react";

type WSStatus = "connecting" | "connected" | "disconnected";

interface UseWebSocketOptions {
  url?: string;
  autoReconnect?: boolean;
  reconnectDelay?: number;
}

export function useWebSocket<T = unknown>(options: UseWebSocketOptions = {}) {
  const {
    url = \`\${window.location.protocol === "https:" ? "wss:" : "ws:"}//\${window.location.host}/ws\`,
    autoReconnect = true,
    reconnectDelay = 3000,
  } = options;

  const [status, setStatus] = useState<WSStatus>("disconnected");
  const [lastMessage, setLastMessage] = useState<T | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimer = useRef<ReturnType<typeof setTimeout>>();

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return;
    setStatus("connecting");
    const ws = new WebSocket(url);

    ws.onopen = () => setStatus("connected");
    ws.onmessage = (event) => {
      try {
        setLastMessage(JSON.parse(event.data));
      } catch {
        setLastMessage(event.data as T);
      }
    };
    ws.onclose = () => {
      setStatus("disconnected");
      if (autoReconnect) {
        reconnectTimer.current = setTimeout(connect, reconnectDelay);
      }
    };
    ws.onerror = () => ws.close();
    wsRef.current = ws;
  }, [url, autoReconnect, reconnectDelay]);

  const send = useCallback((data: unknown) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(typeof data === "string" ? data : JSON.stringify(data));
    }
  }, []);

  const disconnect = useCallback(() => {
    clearTimeout(reconnectTimer.current);
    wsRef.current?.close();
  }, []);

  useEffect(() => {
    connect();
    return () => {
      clearTimeout(reconnectTimer.current);
      wsRef.current?.close();
    };
  }, [connect]);

  return { status, lastMessage, send, disconnect, connect };
}
`;

export function registerWebSocketCommand(program: Command) {
  program
    .command("ws:init")
    .description("Add WebSocket support (@fastify/websocket) + React useWebSocket hook")
    .action(async () => {
      const root = findProjectRoot(process.cwd());
      const srcDir = apiSrcDir(root);
      const apiRoot = apiDir(root);

      const pluginPath = path.join(srcDir, "plugins", "websocket.ts");
      if (await fs.pathExists(pluginPath)) {
        log.warn("WebSocket already initialized (plugins/websocket.ts exists).");
        return;
      }

      await fs.ensureDir(path.dirname(pluginPath));
      await fs.writeFile(pluginPath, WS_PLUGIN, "utf8");
      log.success("Created apps/api/src/plugins/websocket.ts");

      const channelsDir = path.join(srcDir, "app", "Channels");
      await fs.ensureDir(channelsDir);
      await fs.writeFile(path.join(channelsDir, ".gitkeep"), "", "utf8");
      log.success("Created apps/api/src/app/Channels/");

      const pkgPath = path.join(apiRoot, "package.json");
      if (await fs.pathExists(pkgPath)) {
        const pkg = await fs.readJSON(pkgPath);
        pkg.dependencies = {
          ...pkg.dependencies,
          "@fastify/websocket": "^11.0.0",
        };
        await fs.writeJSON(pkgPath, pkg, { spaces: 2 });
        log.success("Added @fastify/websocket to apps/api/package.json");
      }

      const webDir = path.join(root, "apps", "web");
      if (await fs.pathExists(webDir)) {
        const hookPath = path.join(webDir, "src", "hooks", "useWebSocket.ts");
        await fs.ensureDir(path.dirname(hookPath));
        await fs.writeFile(hookPath, WS_CLIENT_HOOK, "utf8");
        log.success("Created apps/web/src/hooks/useWebSocket.ts");
      }

      log.title("WebSocket initialized!");
      console.log("  Server plugin:  apps/api/src/plugins/websocket.ts");
      console.log("  Channels dir:   apps/api/src/app/Channels/");
      console.log("  React hook:     apps/web/src/hooks/useWebSocket.ts");
      console.log("");
      console.log("  Next steps:");
      console.log("  1. npm install");
      console.log("  2. Register the plugin in your app bootstrap:");
      console.log('     import wsPlugin from "./plugins/websocket.js";');
      console.log("     await app.register(wsPlugin);");
      console.log("  3. Create channels: forgejs make:channel Chat");
      console.log("");
      console.log("  React usage:");
      console.log('    const { status, lastMessage, send } = useWebSocket();');
      console.log('    send({ type: "chat", text: "Hello!" });');
    });
}
