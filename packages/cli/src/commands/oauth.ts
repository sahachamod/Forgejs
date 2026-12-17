import fs from "fs-extra";
import path from "node:path";
import { Command } from "commander";
import { log } from "../utils/logger.js";
import { apiSrcDir, findProjectRoot, apiDir } from "../utils/project.js";

const OAUTH_PLUGIN = `import type { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import oauthPlugin from "@fastify/oauth2";

interface OAuthProviderConfig {
  name: string;
  credentials: { client: { id: string; secret: string } };
  startRedirectPath: string;
  callbackUri: string;
  scope?: string[];
  discovery?: { issuer: string };
  tokenHost?: string;
  tokenPath?: string;
  authorizePath?: string;
}

function env(key: string): string {
  return process.env[key] ?? "";
}

export default async function oauthRoutes(fastify: FastifyInstance) {
  const baseUrl = process.env.APP_URL ?? "http://localhost:4000";
  const webUrl = process.env.WEB_URL ?? "http://localhost:5173";

  const providers: OAuthProviderConfig[] = [];

  // Google
  if (env("GOOGLE_CLIENT_ID")) {
    providers.push({
      name: "google",
      credentials: { client: { id: env("GOOGLE_CLIENT_ID"), secret: env("GOOGLE_CLIENT_SECRET") } },
      startRedirectPath: "/api/auth/google",
      callbackUri: \`\${baseUrl}/api/auth/google/callback\`,
      scope: ["openid", "email", "profile"],
      discovery: { issuer: "https://accounts.google.com" },
    });
  }

  // GitHub
  if (env("GITHUB_CLIENT_ID")) {
    providers.push({
      name: "github",
      credentials: { client: { id: env("GITHUB_CLIENT_ID"), secret: env("GITHUB_CLIENT_SECRET") } },
      startRedirectPath: "/api/auth/github",
      callbackUri: \`\${baseUrl}/api/auth/github/callback\`,
      scope: ["user:email"],
      tokenHost: "https://github.com",
      tokenPath: "/login/oauth/access_token",
      authorizePath: "/login/oauth/authorize",
    });
  }

  // Discord
  if (env("DISCORD_CLIENT_ID")) {
    providers.push({
      name: "discord",
      credentials: { client: { id: env("DISCORD_CLIENT_ID"), secret: env("DISCORD_CLIENT_SECRET") } },
      startRedirectPath: "/api/auth/discord",
      callbackUri: \`\${baseUrl}/api/auth/discord/callback\`,
      scope: ["identify", "email"],
      tokenHost: "https://discord.com",
      tokenPath: "/api/oauth2/token",
      authorizePath: "/oauth2/authorize",
    });
  }

  for (const provider of providers) {
    const oauthConfig: Record<string, unknown> = {
      name: \`oauth2-\${provider.name}\`,
      credentials: provider.credentials,
      startRedirectPath: provider.startRedirectPath,
      callbackUri: provider.callbackUri,
      scope: provider.scope,
    };

    if (provider.discovery) {
      oauthConfig.discovery = provider.discovery;
    } else {
      oauthConfig.tokenHost = provider.tokenHost;
      oauthConfig.tokenPath = provider.tokenPath;
      oauthConfig.authorizePath = provider.authorizePath;
    }

    await fastify.register(oauthPlugin, oauthConfig);

    fastify.get(\`/api/auth/\${provider.name}/callback\`, async (request: FastifyRequest, reply: FastifyReply) => {
      try {
        const oauthKey = \`oauth2-\${provider.name}\` as keyof typeof fastify;
        const tokenResult = await (fastify as Record<string, any>)[oauthKey].getAccessTokenFromAuthorizationCodeFlow(request);
        const token = tokenResult.token?.access_token ?? tokenResult.access_token;

        // Fetch user profile based on provider
        let profile: { id: string; email: string; name: string; avatar?: string };
        if (provider.name === "google") {
          const res = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
            headers: { Authorization: \`Bearer \${token}\` },
          });
          const data = await res.json() as { id: string; email: string; name: string; picture?: string };
          profile = { id: data.id, email: data.email, name: data.name, avatar: data.picture };
        } else if (provider.name === "github") {
          const res = await fetch("https://api.github.com/user", {
            headers: { Authorization: \`Bearer \${token}\`, Accept: "application/json" },
          });
          const data = await res.json() as { id: number; login: string; email: string; avatar_url: string; name: string };
          profile = { id: String(data.id), email: data.email ?? \`\${data.login}@github.local\`, name: data.name ?? data.login, avatar: data.avatar_url };
        } else if (provider.name === "discord") {
          const res = await fetch("https://discord.com/api/users/@me", {
            headers: { Authorization: \`Bearer \${token}\` },
          });
          const data = await res.json() as { id: string; email: string; username: string; avatar: string };
          profile = { id: data.id, email: data.email, name: data.username, avatar: data.avatar ? \`https://cdn.discordapp.com/avatars/\${data.id}/\${data.avatar}.png\` : undefined };
        } else {
          return reply.code(400).send({ error: "Unknown provider" });
        }

        // TODO: Find or create user in your database using profile
        // const user = await findOrCreateUser(profile, provider.name);
        // const jwt = signToken(user);

        fastify.log.info({ provider: provider.name, email: profile.email }, "OAuth login");
        return reply.redirect(\`\${webUrl}/auth/callback?provider=\${provider.name}&email=\${encodeURIComponent(profile.email)}&name=\${encodeURIComponent(profile.name)}\`);
      } catch (err) {
        fastify.log.error(err, \`OAuth callback error (\${provider.name})\`);
        return reply.redirect(\`\${webUrl}/auth/callback?error=oauth_failed\`);
      }
    });

    fastify.log.info(\`OAuth provider registered: \${provider.name} -> \${provider.startRedirectPath}\`);
  }

  if (providers.length === 0) {
    fastify.log.warn("No OAuth providers configured. Set GOOGLE_CLIENT_ID, GITHUB_CLIENT_ID, or DISCORD_CLIENT_ID.");
  }
}
`;

const ENV_VARS = `
# ── OAuth Providers ─────────────────────────────────────────────────
# GOOGLE_CLIENT_ID=
# GOOGLE_CLIENT_SECRET=
# GITHUB_CLIENT_ID=
# GITHUB_CLIENT_SECRET=
# DISCORD_CLIENT_ID=
# DISCORD_CLIENT_SECRET=
# APP_URL=http://localhost:4000
# WEB_URL=http://localhost:5173
`;

export function registerOAuthCommand(program: Command) {
  program
    .command("oauth:init")
    .description("Add social login (Google, GitHub, Discord) via @fastify/oauth2")
    .action(async () => {
      const root = findProjectRoot(process.cwd());
      const srcDir = apiSrcDir(root);
      const apiRoot = apiDir(root);

      const pluginPath = path.join(srcDir, "plugins", "oauth.ts");
      if (await fs.pathExists(pluginPath)) {
        log.warn("OAuth already initialized (plugins/oauth.ts exists).");
        return;
      }

      await fs.ensureDir(path.dirname(pluginPath));
      await fs.writeFile(pluginPath, OAUTH_PLUGIN, "utf8");
      log.success("Created apps/api/src/plugins/oauth.ts");

      const pkgPath = path.join(apiRoot, "package.json");
      if (await fs.pathExists(pkgPath)) {
        const pkg = await fs.readJSON(pkgPath);
        pkg.dependencies = { ...pkg.dependencies, "@fastify/oauth2": "^8.0.0" };
        await fs.writeJSON(pkgPath, pkg, { spaces: 2 });
        log.success("Added @fastify/oauth2 to apps/api/package.json");
      }

      const envPath = path.join(apiRoot, "env.example");
      if (await fs.pathExists(envPath)) {
        const existing = await fs.readFile(envPath, "utf8");
        if (!existing.includes("GOOGLE_CLIENT_ID")) {
          await fs.appendFile(envPath, ENV_VARS);
        }
      }
      const envFile = path.join(apiRoot, ".env");
      if (await fs.pathExists(envFile)) {
        const existing = await fs.readFile(envFile, "utf8");
        if (!existing.includes("GOOGLE_CLIENT_ID")) {
          await fs.appendFile(envFile, ENV_VARS);
        }
      }

      log.title("OAuth initialized!");
      console.log("  Plugin: apps/api/src/plugins/oauth.ts");
      console.log("");
      console.log("  Providers (enable by setting env vars):");
      console.log("    Google:  /api/auth/google  -> GOOGLE_CLIENT_ID + SECRET");
      console.log("    GitHub:  /api/auth/github  -> GITHUB_CLIENT_ID + SECRET");
      console.log("    Discord: /api/auth/discord -> DISCORD_CLIENT_ID + SECRET");
      console.log("");
      console.log("  Register in your app:");
      console.log('    import oauthRoutes from "./plugins/oauth.js";');
      console.log("    await app.register(oauthRoutes);");
      console.log("");
      console.log("  Callback redirects to: {WEB_URL}/auth/callback?provider=&email=&name=");
    });
}
