import fs from "fs-extra";
import path from "node:path";
import { Command } from "commander";
import { log } from "../utils/logger.js";
import { apiSrcDir, findProjectRoot } from "../utils/project.js";

const FEATURE_FLAG_SERVICE = `type FlagValue = boolean | number | string;

interface FeatureFlag {
  key: string;
  enabled: boolean;
  rolloutPercent?: number;
  allowlist?: string[];
  metadata?: Record<string, unknown>;
}

const flags = new Map<string, FeatureFlag>();

export class Features {
  static register(flag: FeatureFlag): void {
    flags.set(flag.key, flag);
  }

  static isEnabled(key: string, userId?: string): boolean {
    const flag = flags.get(key);
    if (!flag) return false;
    if (!flag.enabled) return false;

    if (flag.allowlist?.length && userId) {
      if (flag.allowlist.includes(userId)) return true;
    }

    if (flag.rolloutPercent !== undefined && flag.rolloutPercent < 100) {
      if (!userId) return false;
      const hash = simpleHash(key + userId);
      return (hash % 100) < flag.rolloutPercent;
    }

    return true;
  }

  static get<T extends FlagValue = boolean>(key: string): T | undefined {
    const flag = flags.get(key);
    return flag?.enabled as T | undefined;
  }

  static all(): FeatureFlag[] {
    return Array.from(flags.values());
  }

  static loadFromConfig(config: Record<string, Partial<FeatureFlag>>): void {
    for (const [key, value] of Object.entries(config)) {
      flags.set(key, { key, enabled: true, ...value });
    }
  }

  static loadFromEnv(prefix = "FEATURE_"): void {
    for (const [key, value] of Object.entries(process.env)) {
      if (key.startsWith(prefix)) {
        const flagKey = key.slice(prefix.length).toLowerCase().replace(/_/g, "-");
        flags.set(flagKey, { key: flagKey, enabled: value === "true" || value === "1" });
      }
    }
  }
}

function simpleHash(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash + str.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}
`;

const FLAGS_CONFIG = `import { Features } from "../app/Services/Features.js";

// Define your feature flags here
Features.register({ key: "new-dashboard", enabled: false, rolloutPercent: 0 });
Features.register({ key: "dark-mode", enabled: true });
Features.register({ key: "beta-api", enabled: false, allowlist: [] });

// Also load flags from env: FEATURE_NEW_DASHBOARD=true
Features.loadFromEnv();
`;

const USE_FEATURE_HOOK = `import { useState, useEffect } from "react";

const featureCache = new Map<string, boolean>();
let loaded = false;

async function loadFeatures(): Promise<void> {
  if (loaded) return;
  try {
    const res = await fetch("/api/features");
    if (res.ok) {
      const data: Array<{ key: string; enabled: boolean }> = await res.json();
      for (const f of data) featureCache.set(f.key, f.enabled);
    }
  } catch {}
  loaded = true;
}

export function useFeature(key: string): boolean {
  const [enabled, setEnabled] = useState(featureCache.get(key) ?? false);

  useEffect(() => {
    loadFeatures().then(() => {
      setEnabled(featureCache.get(key) ?? false);
    });
  }, [key]);

  return enabled;
}
`;

export function registerFeatureFlagCommand(program: Command) {
  program
    .command("feature-flag:init")
    .description("Add a feature flag system with percentage rollouts and allowlists")
    .action(async () => {
      const root = findProjectRoot(process.cwd());
      const srcDir = apiSrcDir(root);

      const servicePath = path.join(srcDir, "app", "Services", "Features.ts");
      if (await fs.pathExists(servicePath)) {
        log.warn("Feature flags already initialized (Services/Features.ts exists).");
        return;
      }

      await fs.ensureDir(path.dirname(servicePath));
      await fs.writeFile(servicePath, FEATURE_FLAG_SERVICE, "utf8");
      log.success("Created apps/api/src/app/Services/Features.ts");

      const configPath = path.join(srcDir, "config", "features.ts");
      await fs.ensureDir(path.dirname(configPath));
      await fs.writeFile(configPath, FLAGS_CONFIG, "utf8");
      log.success("Created apps/api/src/config/features.ts");

      const webDir = path.join(root, "apps", "web");
      if (await fs.pathExists(webDir)) {
        const hookPath = path.join(webDir, "src", "hooks", "useFeature.ts");
        await fs.ensureDir(path.dirname(hookPath));
        await fs.writeFile(hookPath, USE_FEATURE_HOOK, "utf8");
        log.success("Created apps/web/src/hooks/useFeature.ts");
      }

      log.title("Feature flags initialized!");
      console.log("  Service:  apps/api/src/app/Services/Features.ts");
      console.log("  Config:   apps/api/src/config/features.ts");
      console.log("  Hook:     apps/web/src/hooks/useFeature.ts");
      console.log("");
      console.log("  API usage:");
      console.log('    import { Features } from "../app/Services/Features.js";');
      console.log('    if (Features.isEnabled("new-dashboard", user.id)) { ... }');
      console.log("");
      console.log("  React usage:");
      console.log('    const showBeta = useFeature("beta-api");');
      console.log("    {showBeta && <BetaPanel />}");
      console.log("");
      console.log("  Env override: FEATURE_DARK_MODE=true");
    });
}
