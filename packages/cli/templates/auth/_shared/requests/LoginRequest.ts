export const LoginRequest = {
  body: {
    type: "object",
    required: ["email", "password"],
    properties: {
      email: { type: "string", format: "email", maxLength: 254 },
      password: { type: "string", maxLength: 256 },
    },
  },
} as const;
