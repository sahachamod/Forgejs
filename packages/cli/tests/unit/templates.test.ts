import { describe, it, expect } from "vitest";
import { routeTemplate, testTemplate, controllerTemplate, modelTemplate } from "../../src/generators/templates.js";
import { toKebabCase, toPascalCase } from "../../src/utils/strings.js";

describe("routeTemplate", () => {
  it("registers singular, kebab-case CRUD routes under no prefix of its own (prefix applied by the caller)", () => {
    const { content, fileName, registerSnippet } = routeTemplate("BlogPost");

    expect(fileName).toBe("blog-post.ts");
    expect(content).toContain('fastify.get("/blog-post",');
    expect(content).toContain('fastify.get("/blog-post/:id",');
    expect(content).toContain('fastify.post("/blog-post",');
    expect(content).toContain('fastify.put("/blog-post/:id",');
    expect(content).toContain('fastify.delete("/blog-post/:id",');
    expect(registerSnippet).toContain('{ prefix: "/api" }');
  });

  it("does not pluralize the resource name", () => {
    const { content } = routeTemplate("Post");
    expect(content).toContain('fastify.get("/post",');
    expect(content).not.toContain('"/posts"');
  });
});

describe("testTemplate", () => {
  it("hits the exact /api/<resource> path routeTemplate registers, for the same input name", () => {
    const name = "BlogPost";
    const route = routeTemplate(name);
    const test = testTemplate(name);
    const resource = toKebabCase(toPascalCase(name));

    // This is the regression this test exists for: make:route and make:test must
    // agree on the resource path, or a generated test suite silently tests the
    // wrong URL and every assertion in it is meaningless.
    expect(route.content).toContain(`fastify.get("/${resource}",`);
    expect(test.content).toContain(`describe("/api/${resource}"`);
    expect(test.content).toContain(`url: "/api/${resource}"`);
  });

  it("names the test file after the PascalCase resource", () => {
    expect(testTemplate("blog-post").fileName).toBe("BlogPost.test.ts");
  });

  it("includes happy-path, validation, not-found, and auth-placeholder coverage", () => {
    const { content } = testTemplate("Post");
    expect(content).toContain('describe("happy path"');
    expect(content).toContain('describe("validation"');
    expect(content).toContain('describe("not found"');
    expect(content).toContain("it.todo(");
  });
});

describe("controllerTemplate / modelTemplate naming", () => {
  it("controllerTemplate produces a <Name>Controller class", () => {
    const { content, fileName } = controllerTemplate("Post");
    expect(fileName).toBe("PostController.ts");
    expect(content).toContain("class PostController");
  });

  it("modelTemplate defaults to the 'none' driver shape when no driver is given", () => {
    const { fileName } = modelTemplate("Post");
    expect(fileName).toBe("Post.ts");
  });
});
