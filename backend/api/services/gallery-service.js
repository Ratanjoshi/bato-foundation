const { GalleryItem } = require("../../models");

class GalleryService {
  async getAll(category) {
    const whereClause = category && category !== "All" ? { category } : {};
    const items = await GalleryItem.findAll({
      where: whereClause,
      order: [["createdAt", "DESC"]],
    });
    const categoriesRaw = await GalleryItem.findAll({
      attributes: ["category"],
      group: ["category"],
    });
    const categories = ["All", ...categoriesRaw.map((c) => c.category)];
    return { items, categories };
  }

  async getById(id) {
    return await GalleryItem.findByPk(id);
  }

  async create(data) {
    return await GalleryItem.create(data);
  }

  async update(id, data) {
    const item = await GalleryItem.findByPk(id);
    if (!item) return null;
    return await item.update(data);
  }

  async delete(id) {
    const item = await GalleryItem.findByPk(id);
    if (!item) return null;
    await item.destroy();
    return true;
  }
}

module.exports = new GalleryService();
