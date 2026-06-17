import mongoose from "mongoose";
import { config } from "./app.config";

let isConnected = false;

const connectDatabase = async () => {
  if (isConnected && mongoose.connection.readyState === 1) {
    return;
  }
  try {
    await mongoose.connect(config.MONGO_URI, {
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000,
    });
    isConnected = true;
    console.log("Connected to Mongo database");
  } catch (error) {
    isConnected = false;
    console.error("Error connecting to Mongo database", error);
    // Don't call process.exit in serverless environments
    if (process.env.VERCEL !== "1") {
      process.exit(1);
    }
    throw error;
  }
};

export default connectDatabase;
