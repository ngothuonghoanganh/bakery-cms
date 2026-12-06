import { QueryInterface } from 'sequelize';
import * as bcrypt from 'bcrypt';
import { randomUUID } from 'crypto';
import { UserRole, UserStatus, AuthProvider } from '@bakery-cms/common';

const fixtureRoles = [
  UserRole.MANAGER,
  UserRole.STAFF,
  UserRole.SELLER,
  UserRole.CUSTOMER,
  UserRole.VIEWER,
];

const fixtureEmail = (role: UserRole): string => `${role}@bakery.example.com`;

export const up = async (queryInterface: QueryInterface): Promise<void> => {
  const environment = process.env['NODE_ENV'];
  if ((environment !== 'development' && environment !== 'test') || process.env['SEED_DEMO_USERS'] !== 'true') {
    return;
  }
  if (!['localhost', '127.0.0.1', '::1'].includes(queryInterface.sequelize.config.host ?? '')) {
    throw new Error('Role test users require an isolated loopback database.');
  }

  const password = process.env['DEMO_USERS_PASSWORD'];
  if (!password || password.trim().length < 16 || Buffer.byteLength(password, 'utf8') > 72) {
    throw new Error('DEMO_USERS_PASSWORD must have at least 16 characters and fit within 72 UTF-8 bytes.');
  }

  const hashedPassword = await bcrypt.hash(password, 12);
  const now = new Date();
  const users = [];
  for (const role of fixtureRoles) {
    const email = fixtureEmail(role);
    const existingUser = await queryInterface.rawSelect('users', { where: { email } }, ['id']);
    if (existingUser) continue;

    users.push({
      id: randomUUID(),
      email,
      password_hash: hashedPassword,
      first_name: role.charAt(0).toUpperCase() + role.slice(1),
      last_name: 'Demo',
      role,
      status: UserStatus.ACTIVE,
      provider: AuthProvider.LOCAL,
      provider_id: null,
      email_verified_at: now,
      last_login_at: null,
      login_attempts: 0,
      locked_until: null,
      created_at: now,
      updated_at: now,
      deleted_at: null,
    });
  }

  if (users.length > 0) {
    await queryInterface.bulkInsert('users', users);
  }
};

export const down = async (queryInterface: QueryInterface): Promise<void> => {
  const environment = process.env['NODE_ENV'];
  if ((environment !== 'development' && environment !== 'test') || process.env['SEED_DEMO_USERS'] !== 'true') {
    return;
  }
  if (!['localhost', '127.0.0.1', '::1'].includes(queryInterface.sequelize.config.host ?? '')) {
    throw new Error('Role test users require an isolated loopback database.');
  }

  for (const role of fixtureRoles) {
    await queryInterface.bulkDelete('users', {
      email: fixtureEmail(role),
      role,
      provider: AuthProvider.LOCAL,
    });
  }
};
