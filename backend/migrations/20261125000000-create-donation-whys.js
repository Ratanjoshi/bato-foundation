"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("donation_whys", {
      id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
      },

      tag: {
        type: Sequelize.STRING(100),
        allowNull: false,
      },

      title: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },

      desc: {
        type: Sequelize.TEXT,
        allowNull: false,
      },

      points: {
        type: Sequelize.JSON,
        allowNull: false,
      },

      image: {
        type: Sequelize.STRING(2048),
        allowNull: true,
      },

      alt: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },

      isPublished: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },

      order: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },

      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },

      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
    });

    await queryInterface.addIndex("donation_whys", ["isPublished"]);
    await queryInterface.addIndex("donation_whys", ["order"]);
  },

  async down(queryInterface) {
    await queryInterface.dropTable("donation_whys");
  },
};
