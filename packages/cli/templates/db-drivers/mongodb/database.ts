import mongoose from "mongoose";

/**
 * NoSQL driver: MongoDB via Mongoose. Every model in src/app/models
 * (see `forgejs make:model`) defines its own Schema and calls
 * mongoose.model(...) using this shared connection.
 */
export { mongoose };

export async function connectDatabase(): Promise<void> {
  const uri = process.env.MONGODB_URI ?? "mongodb://localhost:27017/__APP_NAME__";
  await mongoose.connect(uri);
}

export async function disconnectDatabase(): Promise<void> {
  await mongoose.disconnect();
}
