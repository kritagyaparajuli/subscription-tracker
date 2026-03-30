import { mongoose } from "mongoose";
import { DB_URI, NODE_ENV } from "../config/env.js";
import Subscription from "../models/subscription.model.js";

if (!DB_URI) {
  throw new Error("Database URI is not defined in environment variables.");
}

const connectToDatabase = async () => {
  try {
    await mongoose.connect(DB_URI);
    await Subscription.syncIndexes(); // Ensure indexes are created before handling requests
    console.log(
      `Connected to MongoDB database successfully in ${NODE_ENV} environment.`,
    );
  } catch (error) {
    console.error("Failed to connect to the database:", error);
    process.exit(1);
  }
};

export default connectToDatabase;
