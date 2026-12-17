import fs from "fs-extra";
import path from "node:path";
import { Command } from "commander";
import { log } from "../utils/logger.js";
import { apiSrcDir, findProjectRoot, apiDir } from "../utils/project.js";
import { toPascalCase, assertSafeName } from "../utils/strings.js";

const EMAIL_SERVICE = `export interface EmailTemplate {
  subject: string;
  html: string;
  text?: string;
}

export class EmailRenderer {
  static layout(content: string, options: { previewText?: string } = {}): string {
    return \`<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  \${options.previewText ? \`<span style="display:none;max-height:0;overflow:hidden">\${options.previewText}</span>\` : ""}
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; margin: 0; padding: 0; background: #f4f4f5; }
    .container { max-width: 600px; margin: 0 auto; padding: 40px 20px; }
    .card { background: #ffffff; border-radius: 8px; padding: 32px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
    .btn { display: inline-block; padding: 12px 24px; background: #2563eb; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: 600; }
    .footer { text-align: center; padding: 24px; color: #71717a; font-size: 12px; }
    h1 { color: #18181b; margin: 0 0 16px; }
    p { color: #3f3f46; line-height: 1.6; margin: 0 0 16px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="card">
\${content}
    </div>
    <div class="footer">
      <p>&copy; \${new Date().getFullYear()} Your Company. All rights reserved.</p>
      <p><a href="{{unsubscribeUrl}}" style="color:#71717a">Unsubscribe</a></p>
    </div>
  </div>
</body>
</html>\`;
  }
}
`;

const WELCOME_TEMPLATE = `import { EmailRenderer, type EmailTemplate } from "../EmailRenderer.js";

export function welcomeEmail(data: { name: string; loginUrl: string }): EmailTemplate {
  const html = EmailRenderer.layout(\`
      <h1>Welcome, \${data.name}!</h1>
      <p>We're excited to have you on board. Your account is ready to go.</p>
      <p style="text-align:center; padding: 16px 0">
        <a class="btn" href="\${data.loginUrl}">Get Started</a>
      </p>
      <p>If you have any questions, just reply to this email. We're happy to help!</p>
  \`, { previewText: \`Welcome to the platform, \${data.name}!\` });

  return {
    subject: \`Welcome, \${data.name}!\`,
    html,
    text: \`Welcome, \${data.name}! Get started at \${data.loginUrl}\`,
  };
}
`;

const RESET_TEMPLATE = `import { EmailRenderer, type EmailTemplate } from "../EmailRenderer.js";

export function passwordResetEmail(data: { name: string; resetUrl: string; expiresIn: string }): EmailTemplate {
  const html = EmailRenderer.layout(\`
      <h1>Reset your password</h1>
      <p>Hi \${data.name}, we received a request to reset your password.</p>
      <p style="text-align:center; padding: 16px 0">
        <a class="btn" href="\${data.resetUrl}">Reset Password</a>
      </p>
      <p>This link expires in \${data.expiresIn}. If you didn't request this, you can safely ignore it.</p>
  \`, { previewText: "Password reset request" });

  return {
    subject: "Reset your password",
    html,
    text: \`Hi \${data.name}, reset your password at \${data.resetUrl} (expires in \${data.expiresIn})\`,
  };
}
`;

function customEmailTemplate(name: string): string {
  const pascal = toPascalCase(name);
  return `import { EmailRenderer, type EmailTemplate } from "../EmailRenderer.js";

export function ${pascal.charAt(0).toLowerCase() + pascal.slice(1)}Email(data: { name: string }): EmailTemplate {
  const html = EmailRenderer.layout(\`
      <h1>${pascal}</h1>
      <p>Hi \${data.name}, this is the ${name} email template.</p>
  \`);

  return {
    subject: "${pascal}",
    html,
    text: \`Hi \${data.name}, this is the ${name} email.\`,
  };
}
`;
}

export function registerEmailTemplateCommand(program: Command) {
  const cmd = program
    .command("email-template:init")
    .description("Add email template system with layout, Welcome, and PasswordReset emails")
    .action(async () => {
      const root = findProjectRoot(process.cwd());
      const srcDir = apiSrcDir(root);

      const rendererPath = path.join(srcDir, "app", "Mail", "EmailRenderer.ts");
      if (await fs.pathExists(rendererPath)) {
        log.warn("Email templates already initialized (Mail/EmailRenderer.ts exists).");
        return;
      }

      await fs.ensureDir(path.dirname(rendererPath));
      await fs.writeFile(rendererPath, EMAIL_SERVICE, "utf8");
      log.success("Created apps/api/src/app/Mail/EmailRenderer.ts");

      const templatesDir = path.join(srcDir, "app", "Mail", "templates");
      await fs.ensureDir(templatesDir);

      await fs.writeFile(path.join(templatesDir, "welcome.ts"), WELCOME_TEMPLATE, "utf8");
      log.success("Created Mail/templates/welcome.ts");

      await fs.writeFile(path.join(templatesDir, "password-reset.ts"), RESET_TEMPLATE, "utf8");
      log.success("Created Mail/templates/password-reset.ts");

      log.title("Email templates initialized!");
      console.log("  Renderer:  apps/api/src/app/Mail/EmailRenderer.ts");
      console.log("  Templates: apps/api/src/app/Mail/templates/");
      console.log("    - welcome.ts");
      console.log("    - password-reset.ts");
      console.log("");
      console.log("  Usage:");
      console.log('    import { welcomeEmail } from "../app/Mail/templates/welcome.js";');
      console.log('    const { subject, html, text } = welcomeEmail({ name: "John", loginUrl: "..." });');
      console.log('    await mailService.send({ to: "john@example.com", subject, html, text });');
      console.log("");
      console.log("  Create more: forgejs make:email <name>");
    });

  program
    .command("make:email <name>")
    .description("Create a new email template")
    .action(async (name: string) => {
      assertSafeName(name);
      const root = findProjectRoot(process.cwd());
      const srcDir = apiSrcDir(root);

      const rendererPath = path.join(srcDir, "app", "Mail", "EmailRenderer.ts");
      if (!(await fs.pathExists(rendererPath))) {
        log.error("Run email-template:init first.");
        process.exitCode = 1;
        return;
      }

      const templatePath = path.join(srcDir, "app", "Mail", "templates", `${name}.ts`);
      if (await fs.pathExists(templatePath)) {
        log.warn(`Email template "${name}" already exists.`);
        return;
      }

      await fs.writeFile(templatePath, customEmailTemplate(name), "utf8");
      log.success(`Created Mail/templates/${name}.ts`);
    });
}
