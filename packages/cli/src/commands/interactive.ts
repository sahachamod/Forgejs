import prompts from "prompts";
import { Command } from "commander";
import chalk from "chalk";
import { log } from "../utils/logger.js";

interface MenuAction {
  title: string;
  description: string;
  command: string;
}

const MENU: MenuAction[] = [
  { title: "New project",          description: "Scaffold a new full-stack app",             command: "new" },
  { title: "Dev server",           description: "Start API + web with hot reload",           command: "dev" },
  { title: "Add UI component",     description: "Browse and install Tailwind components",    command: "ui:add" },
  { title: "List components",      description: "Show all 116+ available components",        command: "ui:list" },
  { title: "Generate controller",  description: "Create a CRUD controller",                  command: "make:controller" },
  { title: "Generate model",       description: "Create a database model",                   command: "make:model" },
  { title: "Generate resource",    description: "Full resource: controller+model+route+test", command: "make:resource" },
  { title: "Generate CRUD",        description: "Full API + admin UI page",                  command: "make:crud" },
  { title: "Generate middleware",   description: "Create a Fastify middleware",               command: "make:middleware" },
  { title: "Generate service",     description: "Create a service class",                    command: "make:service" },
  { title: "Generate mail",        description: "Create an email template",                  command: "make:mail" },
  { title: "Generate notification", description: "Create a multi-channel notification",      command: "make:notification" },
  { title: "Generate channel",     description: "Create a WebSocket channel",                command: "make:channel" },
  { title: "Generate job",         description: "Create a background job",                   command: "make:job" },
  { title: "Generate schedule",    description: "Create a scheduled task",                   command: "make:schedule" },
  { title: "Generate event",       description: "Create a domain event",                     command: "make:event" },
  { title: "Generate migration",   description: "Create a database migration",               command: "make:migration" },
  { title: "Generate test",        description: "Create a feature test",                     command: "make:test" },
  { title: "Init storage",         description: "Add file upload support (local + S3)",      command: "storage:init" },
  { title: "Init cache",           description: "Add caching layer (memory + Redis)",        command: "cache:init" },
  { title: "Init GraphQL",         description: "Add GraphQL layer (Mercurius)",             command: "graphql:init" },
  { title: "Init i18n",            description: "Add internationalization support",          command: "i18n:init" },
  { title: "Init WebSocket",       description: "Add WebSocket support",                     command: "ws:init" },
  { title: "API versioning",       description: "Create a versioned API route group",        command: "api:version" },
  { title: "Export OpenAPI",        description: "Export OpenAPI spec + TS client",           command: "api:export" },
  { title: "Init E2E tests",       description: "Set up Playwright for end-to-end testing",  command: "test:e2e" },
  { title: "Init Storybook",       description: "Add Storybook for component dev",           command: "storybook:init" },
  { title: "Encrypt env",          description: "Encrypt .env for team sharing",             command: "env:encrypt" },
  { title: "Deploy",               description: "Deploy to Railway / Fly / Render / Docker", command: "deploy" },
  { title: "DB migrate",           description: "Run pending database migrations",           command: "db:migrate" },
  { title: "DB seed",              description: "Run database seeders",                      command: "db:seed" },
  { title: "Security audit",       description: "Check production readiness",                command: "audit" },
  { title: "Project info",         description: "Show project configuration",                command: "info" },
  { title: "Install 3D components", description: "Add 103 Three.js 3D components",          command: "ui:3d" },
  { title: "Add Material UI",      description: "Set up MUI ThemeProvider",                  command: "ui:mui" },
  { title: "Init queue",           description: "Add BullMQ background job processing",      command: "queue:init" },
  { title: "Init rate limiting",   description: "Add API rate limiting",                     command: "rate-limit:init" },
  { title: "Init CORS",            description: "Configure CORS origins",                    command: "cors:init" },
  { title: "Init health checks",   description: "Add health/ready/live endpoints",           command: "health:init" },
  { title: "Init mail provider",   description: "Set up email sending",                      command: "mail:init" },
  { title: "Init logging",         description: "Structured logging with Pino",              command: "log:init" },
  { title: "Init Sentry",          description: "Error tracking + APM",                      command: "sentry:init" },
  { title: "Init feature flags",   description: "Feature flag system with rollouts",         command: "feature-flag:init" },
  { title: "Init search",          description: "Full-text search with MeiliSearch",         command: "search:init" },
  { title: "Init PWA",             description: "Progressive Web App support",               command: "pwa:init" },
  { title: "Generate factory",     description: "Create a model factory for test data",      command: "make:factory" },
  { title: "Init CI/CD",           description: "Generate CI pipeline config",               command: "ci:init" },
  { title: "Docker Compose",       description: "Generate dev environment compose file",     command: "docker:compose" },
  { title: "Init linting",         description: "ESLint + Prettier setup",                   command: "lint:init" },
  { title: "Backup database",      description: "Create a database backup",                  command: "backup:db" },
  { title: "Tinker (REPL)",        description: "Interactive REPL with project context",     command: "tinker" },
  // Tier 5: SaaS & Growth
  { title: "Init Stripe",          description: "Payments, subscriptions & webhooks",        command: "stripe:init" },
  { title: "Init OAuth",           description: "Social login (Google, GitHub, Discord)",     command: "oauth:init" },
  { title: "Init multi-tenancy",   description: "Row-level tenant isolation",                 command: "tenant:init" },
  { title: "Init webhooks",        description: "Webhook sender + receiver with HMAC",        command: "webhook:init" },
  { title: "Init analytics",       description: "Event tracking (PostHog/Mixpanel)",          command: "analytics:init" },
  { title: "Start cron",           description: "Run scheduled tasks from make:schedule",     command: "cron:start" },
  { title: "DB fresh",             description: "Drop all tables + re-migrate + seed",        command: "db:fresh" },
  { title: "DB studio",            description: "Browser-based database viewer",              command: "db:studio" },
  { title: "Mock API server",      description: "JSON mock server for frontend dev",          command: "mock:server" },
  { title: "Init SEO",             description: "Meta tags, sitemap, robots.txt, Open Graph", command: "seo:init" },
  { title: "Init email templates", description: "HTML email system with layout & templates",  command: "email-template:init" },
  { title: "Generate admin panel", description: "CRUD admin pages from model names",          command: "admin:generate" },
  { title: "Create email template", description: "New email template",                        command: "make:email" },
  { title: "Doctor",               description: "Diagnose project health",                    command: "doctor" },
  { title: "Upgrade CLI",          description: "Self-update ForgeJS to latest",              command: "upgrade" },
  { title: "Add workspace",        description: "Add a package to the monorepo",              command: "workspace:add" },
  // Tier 8: Enterprise & Automation
  { title: "Init RBAC",           description: "Roles & permissions system",                 command: "rbac:init" },
  { title: "Generate policy",     description: "Authorization policy class",                 command: "make:policy" },
  { title: "Generate validator",  description: "TypeBox request validation schema",          command: "make:validator" },
  { title: "Generate seeder",     description: "Database seeder file",                       command: "make:seeder" },
  { title: "Generate DTO",        description: "Data Transfer Object for API responses",     command: "make:dto" },
  { title: "API documentation",   description: "Swagger UI at /docs",                        command: "api:docs" },
  { title: "Queue dashboard",     description: "Bull Board for job monitoring",              command: "queue:dashboard" },
  { title: "Init SSE realtime",   description: "Server-Sent Events",                         command: "realtime:init" },
  { title: "Web push",            description: "Web push notifications (VAPID)",             command: "notification:push" },
  { title: "Process monitor",     description: "CPU, memory, request stats endpoint",        command: "monit" },
  { title: "Generate changelog",  description: "Auto-changelog from commits",                command: "changelog:generate" },
  { title: "License check",       description: "Dependency license compliance",              command: "license:check" },
  { title: "DB diagram",          description: "ER diagram from migrations",                 command: "db:diagram" },
  { title: "Bundle analysis",     description: "Analyze build size",                         command: "perf:analyze" },
  { title: "Accessibility audit", description: "axe-core a11y checker",                      command: "a11y:audit" },
];

export function registerInteractiveCommand(program: Command) {
  program
    .command("menu")
    .description("Open an interactive command menu")
    .action(async () => {
      console.log("");
      console.log(chalk.bold.magenta("  ⚡ ForgeJS Interactive Menu"));
      console.log(chalk.dim("  Navigate with arrow keys, select with Enter\n"));

      const answer = await prompts({
        type: "select",
        name: "action",
        message: "What would you like to do?",
        choices: MENU.map((item) => ({
          title: `${chalk.cyan(item.title.padEnd(22))} ${chalk.dim(item.description)}`,
          value: item.command,
        })),
      });

      if (!answer.action) {
        return;
      }

      const cmd = answer.action as string;
      const parts = cmd.split(" ");
      const needsName = cmd.startsWith("make:") || cmd === "new";

      if (needsName) {
        const nameAnswer = await prompts({
          type: "text",
          name: "value",
          message: `Enter a name for ${cmd}:`,
        });
        if (!nameAnswer.value) {
          log.warn("No name provided, aborting.");
          return;
        }
        parts.push(nameAnswer.value);
      }

      log.info(`Running: forgejs ${parts.join(" ")}`);
      console.log(chalk.dim("─".repeat(50)));

      // Re-parse with the selected command
      await program.parseAsync(["node", "forgejs", ...parts]);
    });
}
