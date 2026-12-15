import "dotenv/config";
import { initSentry } from "./observability/sentry.js";
import { initTracing, shutdownTracing } from "./observability/tracing.js";
import { buildApp } from "./app.js";
import { appConfig } from "./config/app.js";
import { connectDatabase } from "./config/database.js";

initSentry();
initTracing();
await connectDatabase();

const app = await buildApp();
app.addHook("onClose", shutdownTracing);

app
  .listen({ port: appConfig.port, host: appConfig.host })
  .then((address) => {
    app.log.info(`${appConfig.name} API listening at ${address}`);
  })
  .catch((err) => {
    app.log.error(err);
    process.exit(1);
  });
