import 'dotenv/config';
import bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import User from '../models/User.js';

const SALT_ROUNDS = 12;

async function seedAdmin() {
  const adminName = (process.env.ADMIN_NAME || 'SmartCare Administrator').trim();
  const adminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const adminPhone = (process.env.ADMIN_PHONE || '').trim();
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
        // Keep legacy Phase 5 document aligned with Phase 6 field names if needed
        let updated = false;
        if (!existingAdmin.name) {
          existingAdmin.name = existingAdmin.get('fullName') || adminName;
          updated = true;
        }
        if (existingAdmin.isActive === undefined) {
          existingAdmin.isActive = true;
          updated = true;
        }
        if (existingAdmin.approvalStatus !== 'approved') {
          existingAdmin.approvalStatus = 'approved';
          updated = true;
        }
        if (updated) {
          await existingAdmin.save();
          console.log('Existing admin account migrated to Phase 6 schema.');
        } else {
          console.log('Admin account already exists. Skipping seed.');
        }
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
      name: adminName,
      email: adminEmail,
      phone: adminPhone,
      password: hashedPassword,
      role: 'admin',
      isActive: true,
      approvalStatus: 'approved',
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
