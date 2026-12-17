import fs from "fs-extra";
import path from "node:path";
import prompts from "prompts";
import { Command } from "commander";
import { log } from "../utils/logger.js";
import { apiSrcDir, findProjectRoot, apiDir } from "../utils/project.js";

type MailProvider = "resend" | "sendgrid" | "smtp";

const MAIL_SERVICE = (provider: MailProvider) => {
  const sendImpl: Record<MailProvider, string> = {
    resend: `    const { Resend } = await import("resend");
    const resend = new Resend(process.env.RESEND_API_KEY);
    await resend.emails.send({
      from: mailConfig.from,
      to,
      subject: message.subject,
      html: message.html(),
      text: message.text(),
    });`,
    sendgrid: `    const sgMail = await import("@sendgrid/mail");
    sgMail.default.setApiKey(process.env.SENDGRID_API_KEY ?? "");
    await sgMail.default.send({
      from: mailConfig.from,
      to,
      subject: message.subject,
      html: message.html(),
      text: message.text(),
    });`,
    smtp: `    const nodemailer = await import("nodemailer");
    const transport = nodemailer.default.createTransport({
      host: process.env.SMTP_HOST ?? "localhost",
      port: Number(process.env.SMTP_PORT ?? 1025),
      secure: process.env.SMTP_SECURE === "true",
      ...(process.env.SMTP_USER ? {
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
      } : {}),
    });
    await transport.sendMail({
      from: mailConfig.from,
      to,
      subject: message.subject,
      html: message.html(),
      text: message.text(),
    });`,
  };

  return `import type { MailMessage } from "../app/Mail/Mail.js";

export interface MailConfig {
  provider: string;
  from: string;
}

export const mailConfig: MailConfig = {
  provider: "${provider}",
  from: process.env.MAIL_FROM ?? "noreply@example.com",
};

export class Mailer {
  static async send(to: string, message: MailMessage): Promise<void> {
${sendImpl[provider]}
  }

  static async sendBulk(recipients: string[], message: MailMessage): Promise<void> {
    await Promise.all(recipients.map((to) => Mailer.send(to, message)));
  }
}
`;
};

const ENV_VARS: Record<MailProvider, string> = {
  resend: `
# ── Mail (Resend) ───────────────────────────────────────────────────
MAIL_FROM=noreply@example.com
RESEND_API_KEY=re_xxxxxxxxxxxx
`,
  sendgrid: `
# ── Mail (SendGrid) ─────────────────────────────────────────────────
MAIL_FROM=noreply@example.com
SENDGRID_API_KEY=SG.xxxxxxxxxxxx
`,
  smtp: `
# ── Mail (SMTP) ─────────────────────────────────────────────────────
MAIL_FROM=noreply@example.com
SMTP_HOST=localhost
SMTP_PORT=1025
SMTP_SECURE=false
# SMTP_USER=
# SMTP_PASS=
`,
};

const PACKAGES: Record<MailProvider, Record<string, string>> = {
  resend: { resend: "^4.0.0" },
  sendgrid: { "@sendgrid/mail": "^8.0.0" },
  smtp: { nodemailer: "^6.9.0" },
};

export function registerMailProviderCommand(program: Command) {
  program
    .command("mail:init")
    .description("Set up email sending (Resend, SendGrid, or SMTP/Nodemailer)")
    .option("--provider <provider>", "Mail provider: resend | sendgrid | smtp")
    .action(async (opts: { provider?: string }) => {
      const root = findProjectRoot(process.cwd());
      const srcDir = apiSrcDir(root);
      const apiRoot = apiDir(root);

      const servicePath = path.join(srcDir, "app", "Services", "Mailer.ts");
      if (await fs.pathExists(servicePath)) {
        log.warn("Mail provider already initialized (Services/Mailer.ts exists).");
        return;
      }

      const providers: MailProvider[] = ["resend", "sendgrid", "smtp"];
      let provider: MailProvider;

      if (opts.provider) {
        if (!providers.includes(opts.provider as MailProvider)) {
          log.error(`Unknown provider "${opts.provider}". Choose: ${providers.join(", ")}`);
          process.exitCode = 1;
          return;
        }
        provider = opts.provider as MailProvider;
      } else if (process.stdin.isTTY) {
        const answer = await prompts({
          type: "select",
          name: "provider",
          message: "Which email provider?",
          choices: [
            { title: "Resend (recommended)", value: "resend" },
            { title: "SendGrid", value: "sendgrid" },
            { title: "SMTP / Nodemailer (dev-friendly with Mailpit)", value: "smtp" },
          ],
        });
        if (!answer.provider) return;
        provider = answer.provider as MailProvider;
      } else {
        provider = "smtp";
      }

      const mailDir = path.join(srcDir, "app", "Mail");
      if (!(await fs.pathExists(path.join(mailDir, "Mail.ts")))) {
        await fs.ensureDir(mailDir);
        await fs.writeFile(
          path.join(mailDir, "Mail.ts"),
          `export interface MailMessage {\n  subject: string;\n  html(): string;\n  text(): string;\n}\n\nexport interface MailDriver {\n  send(to: string, message: MailMessage): Promise<void>;\n}\n`,
          "utf8"
        );
        log.success("Created apps/api/src/app/Mail/Mail.ts (interface)");
      }

      await fs.ensureDir(path.dirname(servicePath));
      await fs.writeFile(servicePath, MAIL_SERVICE(provider), "utf8");
      log.success(`Created apps/api/src/app/Services/Mailer.ts (${provider})`);

      const pkgPath = path.join(apiRoot, "package.json");
      if (await fs.pathExists(pkgPath)) {
        const pkg = await fs.readJSON(pkgPath);
        pkg.dependencies = { ...pkg.dependencies, ...PACKAGES[provider] };
        await fs.writeJSON(pkgPath, pkg, { spaces: 2 });
        log.success(`Added ${Object.keys(PACKAGES[provider]).join(", ")} to package.json`);
      }

      const envPath = path.join(apiRoot, "env.example");
      if (await fs.pathExists(envPath)) {
        const existing = await fs.readFile(envPath, "utf8");
        if (!existing.includes("MAIL_FROM")) {
          await fs.appendFile(envPath, ENV_VARS[provider]);
        }
      }
      const envFile = path.join(apiRoot, ".env");
      if (await fs.pathExists(envFile)) {
        const existing = await fs.readFile(envFile, "utf8");
        if (!existing.includes("MAIL_FROM")) {
          await fs.appendFile(envFile, ENV_VARS[provider]);
        }
      }

      log.title(`Mail initialized with ${provider}!`);
      console.log("  Usage:");
      console.log('    import { Mailer } from "../app/Services/Mailer.js";');
      console.log('    import { WelcomeMail } from "../app/Mail/WelcomeMail.js";');
      console.log('    await Mailer.send("user@example.com", new WelcomeMail("John"));');
      console.log("");
      console.log("  Create templates: forgejs make:mail Welcome");
    });
}
