import { createApp } from "./app.js";
import { env } from "./config/env.js";
import { prisma } from "./db/client.js";

const app = createApp();

async function start() {
  await prisma.$connect();

  app.listen(env.PORT, () => {
    console.log(`Backend listening on http://localhost:${env.PORT}`);
  });
}

start().catch((error) => {
  console.error("Failed to start server:", error);
  process.exit(1);
});
