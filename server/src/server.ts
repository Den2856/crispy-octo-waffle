import { createApp } from "./app.js";
import { connectDatabase } from "./config/db.js";
import { env } from "./config/env.js";


const app = createApp();

async function initializeDatabase(): Promise<void> {
  const isDatabaseConnected = await connectDatabase(env.mongoUri);

  if (isDatabaseConnected) {
    console.log("Database connected successfully");
  }
}

function startServer(): void {
  app.listen(env.port, () => {
    console.log(`Server running on http://localhost:${env.port}`);
  });

  void initializeDatabase().catch((error) => {
    console.error("Database initialization failed", error);
  });
}

startServer();
