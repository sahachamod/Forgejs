import fs from "fs-extra";
import path from "node:path";
import { Command } from "commander";
import { log } from "../utils/logger.js";
import { findProjectRoot, readProjectConfig } from "../utils/project.js";

const MANIFEST = (name: string) => `{
  "name": "${name}",
  "short_name": "${name}",
  "description": "Built with ForgeJS",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#3b82f6",
  "icons": [
    { "src": "/icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/icon-512.png", "sizes": "512x512", "type": "image/png" }
  ]
}
`;

const SERVICE_WORKER = `const CACHE_NAME = "forge-cache-v1";
const PRECACHE_URLS = ["/", "/index.html"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      const fetchPromise = fetch(event.request)
        .then((response) => {
          if (response.ok) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return response;
        })
        .catch(() => cached);
      return cached || fetchPromise;
    })
  );
});
`;

const REGISTER_SW = `export function registerServiceWorker() {
  if ("serviceWorker" in navigator && import.meta.env.PROD) {
    window.addEventListener("load", () => {
      navigator.serviceWorker
        .register("/sw.js")
        .then((reg) => console.log("[PWA] Service worker registered:", reg.scope))
        .catch((err) => console.warn("[PWA] Registration failed:", err));
    });
  }
}
`;

export function registerPwaCommand(program: Command) {
  program
    .command("pwa:init")
    .description("Add Progressive Web App support (manifest, service worker, offline cache)")
    .action(async () => {
      const root = findProjectRoot(process.cwd());
      const config = await readProjectConfig(root);
      const webDir = path.join(root, "apps", "web");

      if (!(await fs.pathExists(webDir))) {
        log.error("No apps/web directory found. PWA requires a web app.");
        process.exitCode = 1;
        return;
      }

      const publicDir = path.join(webDir, "public");
      const manifestPath = path.join(publicDir, "manifest.json");
      if (await fs.pathExists(manifestPath)) {
        log.warn("PWA already initialized (public/manifest.json exists).");
        return;
      }

      await fs.ensureDir(publicDir);
      await fs.writeFile(manifestPath, MANIFEST(config.name), "utf8");
      log.success("Created apps/web/public/manifest.json");

      await fs.writeFile(path.join(publicDir, "sw.js"), SERVICE_WORKER, "utf8");
      log.success("Created apps/web/public/sw.js");

      const libDir = path.join(webDir, "src", "lib");
      await fs.ensureDir(libDir);
      await fs.writeFile(path.join(libDir, "pwa.ts"), REGISTER_SW, "utf8");
      log.success("Created apps/web/src/lib/pwa.ts");

      const indexPath = path.join(webDir, "index.html");
      if (await fs.pathExists(indexPath)) {
        let html = await fs.readFile(indexPath, "utf8");
        if (!html.includes("manifest.json")) {
          html = html.replace(
            "</head>",
            '    <link rel="manifest" href="/manifest.json" />\n    <meta name="theme-color" content="#3b82f6" />\n  </head>'
          );
          await fs.writeFile(indexPath, html, "utf8");
          log.success("Added manifest link to index.html");
        }
      }

      log.title("PWA initialized!");
      console.log("  Manifest:        apps/web/public/manifest.json");
      console.log("  Service Worker:  apps/web/public/sw.js");
      console.log("  Registration:    apps/web/src/lib/pwa.ts");
      console.log("");
      console.log("  Add to your main.tsx:");
      console.log('    import { registerServiceWorker } from "./lib/pwa";');
      console.log("    registerServiceWorker();");
      console.log("");
      console.log("  Add app icons:");
      console.log("    apps/web/public/icon-192.png (192x192)");
      console.log("    apps/web/public/icon-512.png (512x512)");
    });
}
