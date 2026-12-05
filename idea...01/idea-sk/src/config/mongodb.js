import connectDB from '../../db.js';

export default async function initDB() {
  await connectDB();
}

