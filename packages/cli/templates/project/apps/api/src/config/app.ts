export const appConfig = {
  name: "__APP_NAME__",
  port: Number(process.env.PORT ?? 4000),
  host: process.env.HOST ?? "0.0.0.0",
  env: process.env.NODE_ENV ?? "development",
};
