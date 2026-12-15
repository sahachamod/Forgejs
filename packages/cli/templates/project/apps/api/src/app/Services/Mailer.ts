import nodemailer from "nodemailer";

export interface MailMessage {
  to: string;
  subject: string;
  text?: string;
  html?: string;
}

/**
 * Driver picked by MAIL_DRIVER: "log" (default - prints to the console,
 * nothing leaves the box, good for dev) or "smtp" (real send via
 * SMTP_HOST/PORT/USER/PASS). Add another branch here for a provider API
 * (Resend, Postmark, SES, ...) if you don't want to run SMTP yourself.
 */
export class Mailer {
  static async send(message: MailMessage): Promise<void> {
    const driver = process.env.MAIL_DRIVER ?? "log";

    if (driver === "log") {
      // In production, the body is never printed - it's the one place a password-reset
      // token or magic link would otherwise end up sitting in plaintext in whatever log
      // aggregator is watching stdout. Set MAIL_DRIVER=smtp for a real send instead.
      const isProduction = process.env.NODE_ENV === "production";
      const body = isProduction ? "[redacted - set MAIL_DRIVER=smtp to actually send mail in production]" : (message.text ?? message.html ?? "");
      console.log(`[mail] to=${message.to} subject="${message.subject}"\n${body}`);
      return;
    }

    if (driver === "smtp") {
      const transport = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT ?? 587),
        secure: process.env.SMTP_SECURE === "true",
        auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
      });
      await transport.sendMail({
        from: process.env.MAIL_FROM ?? "no-reply@__APP_NAME__.local",
        to: message.to,
        subject: message.subject,
        text: message.text,
        html: message.html,
      });
      return;
    }

    throw new Error(`Unknown MAIL_DRIVER "${driver}" - use "log" or "smtp"`);
  }
}
