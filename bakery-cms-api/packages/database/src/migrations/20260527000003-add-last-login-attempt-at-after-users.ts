import { DataTypes, QueryInterface } from 'sequelize';

const indexName = 'users_last_login_attempt_at_index';

export const up = async (queryInterface: QueryInterface): Promise<void> => {
  const columns = await queryInterface.describeTable('users');
  if (!columns['last_login_attempt_at']) {
    await queryInterface.addColumn('users', 'last_login_attempt_at', {
      type: DataTypes.DATE,
      allowNull: true,
    });
  }

  // Preserve indexes previously installed by the original migration.
  const indexes = (await queryInterface.showIndex('users')) as unknown as { name: string }[];
  if (!indexes.some((index) => index.name === indexName)) {
    await queryInterface.addIndex('users', ['last_login_attempt_at'], { name: indexName });
  }
};

// Earlier application versions use the column too. Preserve it on rollback.
export const down = (): Promise<void> => Promise.resolve();
