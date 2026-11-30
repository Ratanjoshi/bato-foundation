"use strict";

const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class DonationWhy extends Model {
    static associate(models) {
      // No associations required currently.
    }
  }

  DonationWhy.init(
    {
      id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
      },

      tag: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },

      title: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },

      desc: {
        type: DataTypes.TEXT,
        allowNull: false,
      },

      points: {
        type: DataTypes.JSON,
        allowNull: false,
        defaultValue: [],
      },

      image: {
        type: DataTypes.STRING(2048),
        allowNull: true,
      },

      alt: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },

      isPublished: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },

      order: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
    },
    {
      sequelize,
      timestamps: true,
      modelName: "DonationWhy",
      tableName: "donation_whys",
    },
  );

  return DonationWhy;
};
