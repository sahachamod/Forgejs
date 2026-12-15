/** Shared contracts implemented by more than one class, e.g. swappable Services. */
export interface ExampleInterface {
  run(): Promise<void>;
}
