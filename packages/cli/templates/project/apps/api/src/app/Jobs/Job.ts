export interface Job<T = unknown> {
  handle(payload: T): Promise<void>;
}
