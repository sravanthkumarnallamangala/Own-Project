import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`\u2705 MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`\u274C Error: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;