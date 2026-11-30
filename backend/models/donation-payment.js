"use strict";

const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class DonationPayment extends Model {
    static associate(models) {
      DonationPayment.belongsTo(models.Donation, {
        foreignKey: "donationId",
        as: "donation",
      });
    }
  }

  DonationPayment.init(
    {
      id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
      },
      donationId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      provider: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: "khalti",
      },
      purchaseOrderId: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
      },
      pidx: {
        type: DataTypes.STRING,
        allowNull: true,
        unique: true,
      },
      amountPaisa: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      transactionId: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      status: {
        type: DataTypes.ENUM(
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
        type: DataTypes.DATE,
        allowNull: true,
      },
      gatewayResponse: {
        type: DataTypes.JSON,
        allowNull: true,
      },
    },
    {
      sequelize,
      timestamps: true,
      modelName: "DonationPayment",
      tableName: "donation_payments",
    },
  );

  return DonationPayment;
};
