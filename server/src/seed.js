import 'dotenv/config';
import mongoose from 'mongoose';
import { seedDatabase } from './seedData.js';

const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/hireflow';

async function seed() {
  await mongoose.connect(mongoUri);
  await seedDatabase();

  console.log('Seed complete');
  console.log('Employer login: employer@hireflow.dev / password123');
  console.log('Seeker login: seeker@hireflow.dev / password123');
  await mongoose.disconnect();
}

seed().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect();
  process.exit(1);
});
