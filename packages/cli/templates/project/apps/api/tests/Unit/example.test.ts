import { describe, it, expect } from "vitest";

describe("Example unit test", () => {
  it("adds two numbers", () => {
    expect(1 + 2).toBe(3);
  });

  it("handles string concatenation", () => {
    const greeting = `Hello, ${"__APP_NAME__"}`;
    expect(greeting).toContain("__APP_NAME__");
  });

  it("validates an email format", () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    expect(emailRegex.test("user@example.com")).toBe(true);
    expect(emailRegex.test("not-an-email")).toBe(false);
  });
});
