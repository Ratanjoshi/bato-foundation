"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert("GalleryItems", [
      {
        src: "https://images.unsplash.com/photo-1497486751825-1233686d5d80",
        caption: "School supplies distribution",
        category: "Education",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        src: "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c",
        caption: "Health camp in rural village",
        category: "Health",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        src: "https://images.unsplash.com/photo-1521737604893-d14cc237f11d",
        caption: "Community volunteer team",
        category: "Community",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        src: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b",
        caption: "Clean water project",
        category: "Water",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        src: "https://images.unsplash.com/photo-1509099836639-18ba1795216d",
        caption: "Emergency relief distribution",
        category: "Relief",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete("GalleryItems", null, {});
  },
};
