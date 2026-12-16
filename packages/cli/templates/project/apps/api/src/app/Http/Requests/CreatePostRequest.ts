/**
 * JSON Schema used by Fastify to validate the request body
 * before the handler runs. Invalid payloads get a 400 automatically.
 *
 * Usage in routes:
 *   app.post("/api/v1/posts", { schema: { body: CreatePostRequest }, handler: ... });
 */
export const CreatePostRequest = {
  type: "object" as const,
  required: ["title", "content"],
  properties: {
    title: {
      type: "string" as const,
      minLength: 1,
      maxLength: 255,
    },
    content: {
      type: "string" as const,
      minLength: 1,
    },
    status: {
      type: "string" as const,
      enum: ["draft", "published"],
      default: "draft",
    },
    tags: {
      type: "array" as const,
      items: { type: "string" as const, maxLength: 50 },
      maxItems: 10,
    },
  },
  additionalProperties: false,
};

export type CreatePostBody = {
  title: string;
  content: string;
  status?: "draft" | "published";
  tags?: string[];
};
