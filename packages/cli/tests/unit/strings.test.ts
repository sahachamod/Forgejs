import { describe, it, expect } from "vitest";
import { assertSafeName, toPascalCase, toCamelCase, toKebabCase, toTableName } from "../../src/utils/strings.js";

describe("assertSafeName", () => {
  it.each(["Post", "blog-post", "blog_post", "Blog Post", "Post2", "a"])("allows %s", (name) => {
    expect(() => assertSafeName(name)).not.toThrow();
  });

  // assertSafeName is the only gate before a user-supplied name is interpolated,
  // unescaped, into generated source and into output file paths - every one of
  // these must be rejected or it's a code-injection / path-traversal hole.
  it.each([
    "",
    "Post'; DROP TABLE users; --",
    'Post"',
    "Post`",
    "../../etc/passwd",
    "Post/../../x",
    "Post/Sub",
    "Post.ts",
    "Post;rm -rf /",
    "Post(1)",
    "Post\\x",
  ])("rejects %j", (name) => {
    expect(() => assertSafeName(name)).toThrow();
  });
});

describe("case conversion", () => {
  it("toPascalCase", () => {
    expect(toPascalCase("blog-post")).toBe("BlogPost");
    expect(toPascalCase("blog_post")).toBe("BlogPost");
    expect(toPascalCase("Blog Post")).toBe("BlogPost");
    expect(toPascalCase("post")).toBe("Post");
  });

  it("toCamelCase", () => {
    expect(toCamelCase("blog-post")).toBe("blogPost");
    expect(toCamelCase("Post")).toBe("post");
  });

  it("toKebabCase", () => {
    expect(toKebabCase("BlogPost")).toBe("blog-post");
    expect(toKebabCase("Blog Post")).toBe("blog-post");
    expect(toKebabCase("blog_post")).toBe("blog-post");
  });

  it("toTableName pluralizes and snake_cases, without double-pluralizing", () => {
    expect(toTableName("BlogPost")).toBe("blog_posts");
    expect(toTableName("Post")).toBe("posts");
    expect(toTableName("Posts")).toBe("posts");
  });
});
