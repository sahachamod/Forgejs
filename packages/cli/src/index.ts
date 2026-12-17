#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { Command } from "commander";
import chalk from "chalk";
import { packageRoot } from "./utils/paths.js";
import { registerNewCommand } from "./commands/new.js";
import { registerMakeCommands } from "./commands/make.js";
import { registerUiCommands } from "./commands/ui.js";
import { registerDbCommands } from "./commands/db.js";
import { registerDevCommand } from "./commands/dev.js";
import { registerInfoCommand } from "./commands/info.js";
import { registerAuthCommand } from "./commands/auth.js";
import { registerAuditCommand } from "./commands/audit.js";
import { registerGithubCommands } from "./commands/github.js";
import { registerMuiCommand } from "./commands/mui.js";
import { registerThreeUiCommand } from "./commands/threeui.js";
// Tier 1
import { registerStorageCommand } from "./commands/storage.js";
import { registerCacheCommand } from "./commands/cache.js";
import { registerWebSocketCommand } from "./commands/websocket.js";
// Tier 2
import { registerDeployCommand } from "./commands/deploy.js";
import { registerInteractiveCommand } from "./commands/interactive.js";
import { registerApiVersionCommand } from "./commands/api-version.js";
import { registerE2eCommand } from "./commands/e2e.js";
// Tier 3
import { registerPluginCommands } from "./commands/plugin.js";
import { registerGraphqlCommand } from "./commands/graphql.js";
import { registerI18nCommand } from "./commands/i18n.js";
import { registerStorybookCommand } from "./commands/storybook.js";
import { registerOpenApiCommand } from "./commands/openapi.js";
import { registerEnvCommands } from "./commands/env.js";
// Tier 4: Production & DX
import { registerQueueCommand } from "./commands/queue.js";
import { registerTinkerCommand } from "./commands/tinker.js";
import { registerCiCommand } from "./commands/ci.js";
import { registerDockerComposeCommand } from "./commands/docker-compose.js";
import { registerLintCommand } from "./commands/lint.js";
import { registerRateLimitCommand } from "./commands/rate-limit.js";
import { registerCorsCommand } from "./commands/cors.js";
import { registerHealthCommand } from "./commands/health.js";
import { registerMailProviderCommand } from "./commands/mail-provider.js";
import { registerLogCommand } from "./commands/logging.js";
import { registerSentryCommand } from "./commands/sentry.js";
import { registerFeatureFlagCommand } from "./commands/feature-flag.js";
import { registerSearchCommand } from "./commands/search.js";
import { registerBackupCommands } from "./commands/backup.js";
import { registerPwaCommand } from "./commands/pwa.js";
// Tier 5: SaaS & Growth
import { registerStripeCommand } from "./commands/stripe.js";
import { registerOAuthCommand } from "./commands/oauth.js";
import { registerTenantCommand } from "./commands/tenant.js";
import { registerWebhookCommand } from "./commands/webhook.js";
import { registerAnalyticsCommand } from "./commands/analytics.js";
import { registerCronCommand } from "./commands/cron.js";
import { registerDbExtraCommands } from "./commands/db-extra.js";
import { registerMockServerCommand } from "./commands/mock-server.js";
import { registerSeoCommand } from "./commands/seo.js";
import { registerEmailTemplateCommand } from "./commands/email-template.js";
import { registerAdminGenerateCommand } from "./commands/admin-generate.js";
import { registerDoctorCommand } from "./commands/doctor.js";
import { registerUpgradeCommand } from "./commands/upgrade.js";
import { registerWorkspaceCommand } from "./commands/workspace.js";
// Tier 8: Enterprise & Automation
import { registerRbacCommand } from "./commands/rbac.js";
import { registerValidatorCommand } from "./commands/validator.js";
import { registerDtoCommand } from "./commands/dto.js";
import { registerApiDocsCommand } from "./commands/api-docs.js";
import { registerQueueDashboardCommand } from "./commands/queue-dashboard.js";
import { registerRealtimeCommand } from "./commands/realtime.js";
import { registerNotificationPushCommand } from "./commands/notification-push.js";
import { registerMonitCommand } from "./commands/monit.js";
import { registerChangelogCommand } from "./commands/changelog.js";
import { registerLicenseCheckCommand } from "./commands/license-check.js";
import { registerDbDiagramCommand } from "./commands/db-diagram.js";
import { registerPerfCommand } from "./commands/perf.js";
import { registerA11yCommand } from "./commands/a11y.js";

const { version } = JSON.parse(fs.readFileSync(path.join(packageRoot, "package.json"), "utf8")) as { version: string };

const program = new Command();

program
  .name("forgejs")
  .description(chalk.bold("ForgeJS") + " - organized full-stack structure, Fastify API, React + Tailwind UI, SQL or NoSQL")
  .version(version);

// Core
registerNewCommand(program);
registerDevCommand(program);
registerInteractiveCommand(program);
registerMakeCommands(program);
registerAuthCommand(program);
registerDbCommands(program);
registerUiCommands(program);
registerInfoCommand(program);
registerAuditCommand(program);
registerGithubCommands(program);
registerMuiCommand(program);
registerThreeUiCommand(program);
// Tier 1: Infrastructure
registerStorageCommand(program);
registerCacheCommand(program);
registerWebSocketCommand(program);
// Tier 2: DX & Deployment
registerDeployCommand(program);
registerApiVersionCommand(program);
registerE2eCommand(program);
// Tier 3: Ecosystem
registerPluginCommands(program);
registerGraphqlCommand(program);
registerI18nCommand(program);
registerStorybookCommand(program);
registerOpenApiCommand(program);
registerEnvCommands(program);
// Tier 4: Production & DX
registerQueueCommand(program);
registerTinkerCommand(program);
registerCiCommand(program);
registerDockerComposeCommand(program);
registerLintCommand(program);
registerRateLimitCommand(program);
registerCorsCommand(program);
registerHealthCommand(program);
registerMailProviderCommand(program);
registerLogCommand(program);
registerSentryCommand(program);
registerFeatureFlagCommand(program);
registerSearchCommand(program);
registerBackupCommands(program);
registerPwaCommand(program);
// Tier 5: SaaS & Growth
registerStripeCommand(program);
registerOAuthCommand(program);
registerTenantCommand(program);
registerWebhookCommand(program);
registerAnalyticsCommand(program);
registerCronCommand(program);
registerDbExtraCommands(program);
registerMockServerCommand(program);
registerSeoCommand(program);
registerEmailTemplateCommand(program);
registerAdminGenerateCommand(program);
registerDoctorCommand(program);
registerUpgradeCommand(program);
registerWorkspaceCommand(program);
// Tier 8: Enterprise & Automation
registerRbacCommand(program);
registerValidatorCommand(program);
registerDtoCommand(program);
registerApiDocsCommand(program);
registerQueueDashboardCommand(program);
registerRealtimeCommand(program);
registerNotificationPushCommand(program);
registerMonitCommand(program);
registerChangelogCommand(program);
registerLicenseCheckCommand(program);
registerDbDiagramCommand(program);
registerPerfCommand(program);
registerA11yCommand(program);

program.parseAsync(process.argv).catch((err) => {
  console.error(chalk.red("✗"), err instanceof Error ? err.message : err);
  process.exit(1);
});
