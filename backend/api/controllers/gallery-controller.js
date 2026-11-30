const galleryService = require("../services/gallery-service");

class GalleryController {
  async getGallery(req, res, next) {
    try {
      const { category } = req.query;
      const data = await galleryService.getAll(category);
      return res
        .status(200)
        .json({ title: "Success", message: "Gallery fetched", data });
    } catch (error) {
      next(error);
    }
  }

  async getGalleryItem(req, res, next) {
    try {
      const item = await galleryService.getById(req.params.id);
      if (!item)
        return res
          .status(404)
          .json({ title: "Not Found", message: "Item not found", data: [] });
      return res
        .status(200)
        .json({ title: "Success", message: "Item fetched", data: item });
    } catch (error) {
      next(error);
    }
  }

  async createGalleryItem(req, res, next) {
    try {
      const item = await galleryService.create(req.body);
      return res
        .status(201)
        .json({ title: "Created", message: "Item created", data: item });
    } catch (error) {
      next(error);
    }
  }

  async updateGalleryItem(req, res, next) {
    try {
      const item = await galleryService.update(req.params.id, req.body);
      if (!item)
        return res
          .status(404)
          .json({ title: "Not Found", message: "Item not found", data: [] });
      return res
        .status(200)
        .json({ title: "Success", message: "Item updated", data: item });
    } catch (error) {
      next(error);
    }
  }

  async deleteGalleryItem(req, res, next) {
    try {
      const deleted = await galleryService.delete(req.params.id);
      if (!deleted)
        return res
          .status(404)
          .json({ title: "Not Found", message: "Item not found", data: [] });
      return res.status(200).json({
        title: "Success",
        message: "Item deleted successfully",
        data: [],
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new GalleryController();
