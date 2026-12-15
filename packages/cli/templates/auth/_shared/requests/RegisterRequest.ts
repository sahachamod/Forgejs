export const RegisterRequest = {
  body: {
    type: "object",
    required: ["email", "password"],
    properties: {
      email: { type: "string", format: "email", maxLength: 254 },
      password: { type: "string", minLength: 8, maxLength: 256 },
      name: { type: "string", maxLength: 255 },
    },
  },
} as const;
