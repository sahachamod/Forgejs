/**
 * Actions hold one unit of business logic reused across controllers, jobs, or
 * CLI scripts - thin and single-purpose, unlike Services (longer-lived
 * integrations) or Controllers (HTTP-specific).
 */
export class ExampleAction {
  async execute(input: { name: string }): Promise<string> {
    return `Hello, ${input.name}!`;
  }
}
