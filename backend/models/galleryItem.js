"use strict";
const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class GalleryItem extends Model {
    static associate(models) {
      // define association here if needed
    }
  }

  GalleryItem.init(
    {
      src: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      caption: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      category: {
        type: DataTypes.STRING,
        allowNull: false,
      },
    },
    {
      sequelize,
      modelName: "GalleryItem",
    },
  );

  return GalleryItem;
};
