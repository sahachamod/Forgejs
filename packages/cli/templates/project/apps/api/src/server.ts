import "dotenv/config";
import { buildApp } from "./app.js";
import { appConfig } from "./config/app.js";
import { connectDatabase } from "./config/database.js";

await connectDatabase();

const app = await buildApp();

app
  .listen({ port: appConfig.port, host: appConfig.host })
  .then((address) => {
    app.log.info(`${appConfig.name} API listening at ${address}`);
  })
  .catch((err) => {
    app.log.error(err);
    process.exit(1);
  });
