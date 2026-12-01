"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn("Partners", "logo", {
      type: Sequelize.STRING,
      allowNull: true,
    });

    await queryInterface.addColumn("Partners", "website", {
      type: Sequelize.STRING,
      allowNull: true,
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn("Partners", "website");
    await queryInterface.removeColumn("Partners", "logo");
  },
};
