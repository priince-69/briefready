
import mongoose from "mongoose";

const connectDB = async (): Promise<void> => {
  try {
    const mongoURI = process.env.MONGODB_URI;

    if (!mongoURI) {
      throw new Error("MONGODB_URI is missing in .env file");
    }

    const connection = await mongoose.connect(mongoURI);

    console.log("-----------------------------------");
    console.log("MongoDB Connected Successfully!");
    console.log(`Database Host: ${connection.connection.host}`);
    console.log("-----------------------------------");

  } catch (error) {
    console.error("MongoDB Connection Failed:");

    if (error instanceof Error) {
      console.error(error.message);
    }

    process.exit(1);
  }
};

export default connectDB;
