import bcrypt from "bcrypt";

const firstNames = [
  "Alex", "Jordan", "Taylor", "Morgan", "Casey",
  "Riley", "Avery", "Quinn", "Sage", "Rowan",
  "Harper", "Emery", "Dakota", "Reese", "Finley",
];

const lastNames = [
  "Smith", "Johnson", "Chen", "Garcia", "Kim",
  "Patel", "Santos", "Nguyen", "Anderson", "Silva",
  "Thomas", "Martinez", "Robinson", "Clark", "Lewis",
];

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export class UserFactory {
  static async make(overrides: Record<string, unknown> = {}) {
    const first = pick(firstNames);
    const last = pick(lastNames);
    const name = `${first} ${last}`;
    const email = `${first.toLowerCase()}.${last.toLowerCase()}${Math.floor(Math.random() * 999)}@example.com`;

    return {
      name,
      email,
      password: await bcrypt.hash("password", 10),
      role: "user" as const,
      ...overrides,
    };
  }

  static async makeMany(count: number, overrides: Record<string, unknown> = {}) {
    return Promise.all(Array.from({ length: count }, () => UserFactory.make(overrides)));
  }
}
