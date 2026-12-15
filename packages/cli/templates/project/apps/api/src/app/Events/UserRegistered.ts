import type { AppEvent } from "./Event.js";
import type { AuthUser } from "../../types/contracts.js";

export class UserRegistered implements AppEvent {
  static readonly eventName = "UserRegistered";
  readonly name = UserRegistered.eventName;

  constructor(public readonly user: AuthUser) {}
}
