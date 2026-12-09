import 'dotenv/config';
import { connectDB, disconnectDB } from '../config/db.js';
import { seedDatabaseIfEmpty } from './seedData.js';

async function run() {
  try {
    await connectDB();
    const force = process.argv.includes('--force');
    await seedDatabaseIfEmpty(force);
    await disconnectDB();
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err);
    process.exit(1);
  }
}

run();
