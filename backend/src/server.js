import app from './app.js';
import { connectDB, getDbStatus } from './config/db.js';
import dotenv from 'dotenv';

dotenv.config();

const PORT = process.env.PORT || 5000;

async function startServer() {
  console.log('----------------------------------------------------');
  console.log('Starting AI Company Assistant Server...');
  console.log('----------------------------------------------------');

  // Attempt database connection
  await connectDB();

  const status = getDbStatus();
  console.log(`[Status] Database Engine: ${status.provider} (${status.database})`);

  app.listen(PORT, () => {
    console.log(` Server running on port ${PORT}`);
    console.log(` Health Check: http://localhost:${PORT}/api/health`);
    console.log(` Ready for API requests`);
    console.log('----------------------------------------------------');
  });
}

startServer();
