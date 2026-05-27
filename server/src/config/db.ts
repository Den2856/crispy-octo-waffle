import mongoose from "mongoose";

const connectionLabels: Record<number, string> = {
  0: "disconnected",
  1: "connected",
  2: "connecting",
  3: "disconnecting"
};

export async function connectDatabase(uri: string): Promise<boolean> {
  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 1500,
    });
    console.log(`MongoDB connected: ${mongoose.connection.host}`);
    return true;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown MongoDB error";
    console.warn("MongoDB connection skipped:", message);
    return false;
  }
}

export function getDatabaseState(): string {
  return connectionLabels[mongoose.connection.readyState] || "unknown";
}
