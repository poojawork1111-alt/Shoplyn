import app from '../server/src/app.js';
import { connectDB } from '../server/src/config/db.js';
import { seedDatabaseIfEmpty } from '../server/src/utils/seedData.js';

let seeded = false;

export default async function handler(req, res) {
  await connectDB();
  if (!seeded) {
    await seedDatabaseIfEmpty();
    seeded = true;
  }
  return app(req, res);
}
