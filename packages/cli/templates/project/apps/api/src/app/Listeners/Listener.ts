import type { AppEvent } from "../Events/Event.js";

export interface Listener<T extends AppEvent = AppEvent> {
  handle(event: T): Promise<void> | void;
}
