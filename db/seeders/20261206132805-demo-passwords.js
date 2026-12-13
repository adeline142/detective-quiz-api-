'use strict';

const bcrypt = require('bcryptjs');

const DEMO_PASSWORD = 'Passw0rd!demo';
const SCHOOL_IDS = ['2023-0001', '2023-0002', '2023-0003', '2023-0004', '2023-0005'];

module.exports = {
  async up (queryInterface, Sequelize) {
    const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
    await queryInterface.bulkUpdate(
      'users',
      { password_hash: passwordHash },
      { school_id: SCHOOL_IDS }
    );
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkUpdate(
      'users',
      { password_hash: null },
      { school_id: SCHOOL_IDS }
    );
  },
};
