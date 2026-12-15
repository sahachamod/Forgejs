import { Mailer } from "../Services/Mailer.js";

/**
 * Dispatch with: await new ExampleNotification(user.email).send();
 * Add SMS/push branches the same way - one class per notification, one `send()`.
 */
export class ExampleNotification {
  constructor(private readonly to: string) {}

  async send(): Promise<void> {
    await Mailer.send({ to: this.to, subject: "Welcome", text: "Thanks for signing up!" });
  }
}
