import type { Listener } from "./Listener.js";
import type { UserRegistered } from "../Events/UserRegistered.js";

export class LogUserRegistration implements Listener<UserRegistered> {
  async handle(event: UserRegistered) {
    console.log(`[event] UserRegistered: ${event.user.email}`);
  }
}
