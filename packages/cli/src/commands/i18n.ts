import fs from "fs-extra";
import path from "node:path";
import { Command } from "commander";
import { log } from "../utils/logger.js";
import { findProjectRoot, webSrcDir, apiSrcDir } from "../utils/project.js";

const EN_TRANSLATIONS = `{
  "common": {
    "welcome": "Welcome",
    "signIn": "Sign In",
    "signUp": "Sign Up",
    "signOut": "Sign Out",
    "save": "Save",
    "cancel": "Cancel",
    "delete": "Delete",
    "edit": "Edit",
    "loading": "Loading...",
    "error": "Something went wrong",
    "success": "Success",
    "confirm": "Are you sure?",
    "search": "Search...",
    "noResults": "No results found",
    "back": "Back",
    "next": "Next",
    "previous": "Previous"
  },
  "auth": {
    "email": "Email",
    "password": "Password",
    "forgotPassword": "Forgot your password?",
    "rememberMe": "Remember me",
    "loginSuccess": "Successfully signed in",
    "logoutSuccess": "Successfully signed out"
  },
  "errors": {
    "required": "This field is required",
    "invalidEmail": "Please enter a valid email",
    "minLength": "Must be at least {{min}} characters",
    "maxLength": "Must be at most {{max}} characters",
    "notFound": "Page not found",
    "serverError": "Internal server error"
  }
}
`;

const USE_TRANSLATION_HOOK = `import { useState, useCallback } from "react";

type NestedRecord = { [key: string]: string | NestedRecord };
type TranslationFiles = Record<string, NestedRecord>;

const translations: TranslationFiles = {};
const loadedLocales = new Set<string>();

async function loadLocale(locale: string): Promise<NestedRecord> {
  if (loadedLocales.has(locale)) return translations[locale];
  try {
    const mod = await import(\`../i18n/\${locale}.json\`);
    translations[locale] = mod.default;
    loadedLocales.add(locale);
    return translations[locale];
  } catch {
    console.warn(\`[i18n] Locale "\${locale}" not found, falling back to "en"\`);
    if (locale !== "en") return loadLocale("en");
    return {};
  }
}

function getNestedValue(obj: NestedRecord, path: string): string | undefined {
  const keys = path.split(".");
  let current: unknown = obj;
  for (const key of keys) {
    if (current == null || typeof current !== "object") return undefined;
    current = (current as Record<string, unknown>)[key];
  }
  return typeof current === "string" ? current : undefined;
}

function interpolate(text: string, params: Record<string, string | number>): string {
  return text.replace(/\\{\\{(\\w+)\\}\\}/g, (_, key) => String(params[key] ?? \`{{\${key}}}\`));
}

let currentLocale = typeof navigator !== "undefined"
  ? navigator.language.split("-")[0]
  : "en";

export function useTranslation() {
  const [locale, setLocaleState] = useState(currentLocale);
  const [, setRerender] = useState(0);

  const setLocale = useCallback(async (newLocale: string) => {
    currentLocale = newLocale;
    await loadLocale(newLocale);
    setLocaleState(newLocale);
    setRerender((n) => n + 1);
  }, []);

  const t = useCallback(
    (key: string, params: Record<string, string | number> = {}): string => {
      const dict = translations[locale] ?? translations.en ?? {};
      const value = getNestedValue(dict, key);
      if (!value) return key;
      return interpolate(value, params);
    },
    [locale]
  );

  return { t, locale, setLocale };
}

export async function initI18n(locale?: string): Promise<void> {
  const target = locale ?? currentLocale;
  await loadLocale(target);
  currentLocale = target;
}
`;

const API_MIDDLEWARE = `import type { FastifyRequest, FastifyReply } from "fastify";

const DEFAULT_LOCALE = process.env.DEFAULT_LOCALE ?? "en";
const SUPPORTED_LOCALES = (process.env.SUPPORTED_LOCALES ?? "en").split(",").map((s) => s.trim());

export async function localeMiddleware(request: FastifyRequest, reply: FastifyReply) {
  const headerLocale = request.headers["accept-language"]?.split(",")[0]?.split("-")[0];
  const queryLocale = (request.query as Record<string, string>)?.locale;
  const locale = queryLocale ?? headerLocale ?? DEFAULT_LOCALE;
  (request as Record<string, unknown>).locale = SUPPORTED_LOCALES.includes(locale) ? locale : DEFAULT_LOCALE;
}
`;

export function registerI18nCommand(program: Command) {
  program
    .command("i18n:init")
    .description("Add internationalization (i18n) support with translation files, React hook, and API middleware")
    .action(async () => {
      const root = findProjectRoot(process.cwd());

      const webDir = path.join(root, "apps", "web");
      if (await fs.pathExists(webDir)) {
        const web = webSrcDir(root);
        const i18nDir = path.join(web, "i18n");

        if (await fs.pathExists(i18nDir)) {
          log.warn("i18n already initialized (apps/web/src/i18n/ exists).");
        } else {
          await fs.ensureDir(i18nDir);
          await fs.writeFile(path.join(i18nDir, "en.json"), EN_TRANSLATIONS, "utf8");
          log.success("Created apps/web/src/i18n/en.json");

          const esTranslations = EN_TRANSLATIONS
            .replace('"Welcome"', '"Bienvenido"')
            .replace('"Sign In"', '"Iniciar sesión"')
            .replace('"Sign Up"', '"Registrarse"')
            .replace('"Sign Out"', '"Cerrar sesión"')
            .replace('"Save"', '"Guardar"')
            .replace('"Cancel"', '"Cancelar"')
            .replace('"Delete"', '"Eliminar"')
            .replace('"Loading..."', '"Cargando..."')
            .replace('"Search..."', '"Buscar..."');
          await fs.writeFile(path.join(i18nDir, "es.json"), esTranslations, "utf8");
          log.success("Created apps/web/src/i18n/es.json (sample)");

          const hookPath = path.join(web, "hooks", "useTranslation.ts");
          await fs.ensureDir(path.dirname(hookPath));
          await fs.writeFile(hookPath, USE_TRANSLATION_HOOK, "utf8");
          log.success("Created apps/web/src/hooks/useTranslation.ts");
        }
      }

      let created = false;
      const apiSrc = apiSrcDir(root);
      const middlewarePath = path.join(apiSrc, "app", "Http", "Middleware", "LocaleMiddleware.ts");
      if (!(await fs.pathExists(middlewarePath))) {
        await fs.ensureDir(path.dirname(middlewarePath));
        await fs.writeFile(middlewarePath, API_MIDDLEWARE, "utf8");
        log.success("Created apps/api/src/app/Http/Middleware/LocaleMiddleware.ts");
        created = true;
      }

      if (!created && (await fs.pathExists(path.join(root, "apps", "web", "src", "i18n")))) {
        log.warn("i18n already fully initialized.");
        return;
      }

      log.title("i18n initialized!");
      console.log("  Translation files:  apps/web/src/i18n/{locale}.json");
      console.log("  React hook:         useTranslation() -> { t, locale, setLocale }");
      console.log("  API middleware:      LocaleMiddleware (reads Accept-Language)");
      console.log("");
      console.log("  Usage in React:");
      console.log('    import { useTranslation } from "@/hooks/useTranslation";');
      console.log('    const { t, setLocale } = useTranslation();');
      console.log('    <h1>{t("common.welcome")}</h1>');
      console.log('    <button onClick={() => setLocale("es")}>Español</button>');
      console.log("");
      console.log("  Add a new locale: create apps/web/src/i18n/{code}.json");
    });
}
