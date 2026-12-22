import 'dotenv/config';
import bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import User from '../models/User.js';

const SALT_ROUNDS = 12;

async function seedAdmin() {
  const adminName = (process.env.ADMIN_NAME || 'SmartCare Administrator').trim();
  const adminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || '';

  if (
    !adminEmail ||
    !adminPassword ||
    adminEmail === 'your_admin_email' ||
    adminPassword === 'your_strong_admin_password'
  ) {
    console.error(
      'Missing ADMIN_EMAIL or ADMIN_PASSWORD. Please configure them in server/.env before running the seed script.'
    );
    process.exitCode = 1;
    return;
  }

  if (adminPassword.length < 8) {
    console.error('ADMIN_PASSWORD must be at least 8 characters long.');
    process.exitCode = 1;
    return;
  }

  try {
    await connectDB();

    const existingAdmin = await User.findOne({
      $or: [{ role: 'admin' }, { email: adminEmail }],
    });

    if (existingAdmin) {
      if (existingAdmin.role === 'admin') {
        console.log('Admin account already exists. Skipping seed.');
      } else {
        console.error(
          'An account with ADMIN_EMAIL already exists with a different role. Seed aborted.'
        );
        process.exitCode = 1;
      }
      return;
    }

    const hashedPassword = await bcrypt.hash(adminPassword, SALT_ROUNDS);

    await User.create({
      fullName: adminName,
      email: adminEmail,
      password: hashedPassword,
      role: 'admin',
      isApproved: true,
    });

    console.log('Initial admin account created successfully.');
  } catch (error) {
    console.error(`Admin seed failed: ${error.message}`);
    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
    }
  }
}

seedAdmin();
