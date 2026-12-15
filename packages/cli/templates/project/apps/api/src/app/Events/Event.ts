/** Give every event a stable `name` - that's what listeners subscribe to. */
export interface AppEvent {
  readonly name: string;
}
