/**
 * Seeder: Create admin user
 * 
 * Creates the initial admin user for system access.
 * Uses environment variables for configuration.
 * Idempotent - safe to run multiple times.
 */

import { QueryInterface } from 'sequelize';
import * as bcrypt from 'bcrypt';
import { randomUUID } from 'crypto';
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config();

export const up = async (queryInterface: QueryInterface): Promise<void> => {
  const adminEmail = process.env['ADMIN_EMAIL']?.trim().toLowerCase();
  const adminPassword = process.env['ADMIN_PASSWORD'];
  if (!adminEmail && !adminPassword) {
    console.log('Skipping admin seed: configure ADMIN_EMAIL and ADMIN_PASSWORD to enable it.');
    return;
  }
  if (!adminEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(adminEmail) || !adminPassword) {
    throw new Error('Set a valid ADMIN_EMAIL and an ADMIN_PASSWORD to seed an admin.');
  }
  if (adminPassword.trim().length < 16 || Buffer.byteLength(adminPassword, 'utf8') > 72) {
    throw new Error('ADMIN_PASSWORD must have at least 16 characters and fit within 72 UTF-8 bytes.');
  }

  const adminFirstName = process.env['ADMIN_FIRST_NAME'] || 'Admin';
  const adminLastName = process.env['ADMIN_LAST_NAME'] || 'User';

  // Check if admin user already exists
  const existingAdmin = await queryInterface.rawSelect(
    'users',
    {
      where: {
        email: adminEmail,
        role: 'admin',
      },
    },
    ['id']
  );

  // Skip if admin already exists
  if (existingAdmin) {
    console.log('Skipping admin seed: the configured admin already exists.');
    return;
  }

  // Hash the admin password with bcrypt (12 rounds as per security requirements)
  const hashedPassword = await bcrypt.hash(adminPassword, 12);

  // Create admin user data
  const adminUser = {
    id: randomUUID(),
    email: adminEmail,
    password_hash: hashedPassword,
    first_name: adminFirstName,
    last_name: adminLastName,
    role: 'admin',
    status: 'active',
    provider: 'local',
    provider_id: null,
    email_verified_at: new Date(),
    last_login_at: null,
    login_attempts: 0,
    locked_until: null,
    created_at: new Date(),
    updated_at: new Date(),
    deleted_at: null,
  };

  // Insert admin user
  await queryInterface.bulkInsert('users', [adminUser]);

  console.log('Admin user seeded.');
};

// The configured address may have belonged to an admin before this seed ran.
// Manage removal of that account explicitly to avoid deleting existing access.
export const down = (): Promise<void> => Promise.resolve();
