import 'dotenv/config';
import app from './app.js';
import { connectDB } from './config/db.js';
import { seedDatabaseIfEmpty } from './utils/seedData.js';

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await connectDB();
    await seedDatabaseIfEmpty();

    app.listen(PORT, () => {
      console.log(`Shoplyn API server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start Shoplyn server:', err);
    process.exit(1);
  }
}

startServer();
