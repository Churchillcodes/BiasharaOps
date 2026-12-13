import { setServers } from "node:dns";
import mongoose from "mongoose";
import { logger } from "../utils/logger.js";

setServers(["8.8.8.8", "1.1.1.1"]);

export function isPlaceholderUri(uri) {
  return (
    !uri ||
    uri.includes("<user>") ||
    uri.includes("<password>") ||
    uri.includes("<cluster>")
  );
}

export async function connectDb(uri) {
  if (isPlaceholderUri(uri)) {
    throw new Error(
      "Database URI is still a placeholder. Update MONGODB_URI in server/.env with a valid MongoDB Atlas connection string.",
    );
  }

  await mongoose.connect(uri);
  logger.info("Connected to MongoDB");
}

export function getDbStatus() {
  const states = {
    0: "disconnected",
    1: "connected",
    2: "connecting",
    3: "disconnecting",
  };
  return states[mongoose.connection.readyState] ?? "unknown";
}
