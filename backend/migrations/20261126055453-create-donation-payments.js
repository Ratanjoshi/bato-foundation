"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("donation_payments", {
      id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
      },

      donationId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: "donations",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },

      provider: {
        type: Sequelize.STRING,
        allowNull: false,
        defaultValue: "khalti",
      },

      purchaseOrderId: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true,
      },

      pidx: {
        type: Sequelize.STRING,
        allowNull: true,
        unique: true,
      },

      amountPaisa: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },

      transactionId: {
        type: Sequelize.STRING,
        allowNull: true,
      },

      status: {
        type: Sequelize.ENUM(
          "initiated",
          "pending",
          "completed",
          "failed",
          "expired",
          "cancelled",
        ),
        allowNull: false,
        defaultValue: "initiated",
      },

      verifiedAt: {
        type: Sequelize.DATE,
        allowNull: true,
      },

      gatewayResponse: {
        type: Sequelize.JSON,
        allowNull: true,
      },

      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },

      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("donation_payments");
  },
};
