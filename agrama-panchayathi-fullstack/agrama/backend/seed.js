require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Admin = require('./models/Admin');

const seedAdmin = async () => {
  const username = 'superadmin';
  const password = process.env.ADMIN_PASSWORD;
  if (!password) throw new Error('ADMIN_PASSWORD is required to seed the superadmin.');

  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');

  const hashed = await bcrypt.hash(password, 12);

  const count = await Admin.countDocuments();
  if (count === 0) {
    await Admin.create({ username, password: hashed, role: 'superadmin' });
    console.log('Superadmin created: username=superadmin');
  } else {
    console.log('ℹ️ Admin(s) already exist. Skipping.');
  }

  mongoose.connection.close();
  process.exit(0);
};

seedAdmin().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
