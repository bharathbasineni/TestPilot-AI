import dotenv from 'dotenv';
import app from './app.js';
import { connectDB } from './config/db.js';

dotenv.config({ path: new URL('./.env', import.meta.url) });

const port = Number(process.env.PORT) || 5000;

async function startServer() {
  await connectDB();

  app.listen(port, () => {
    console.log(`TestPilot AI API listening on port ${port}`);
  });
}

startServer();
