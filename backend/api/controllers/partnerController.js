const partnerService = require("../services/partnerService");

exports.getPartners = async (req, res, next) => {
  try {
    const isAdmin = req.query.all === "true";

    const partners = await partnerService.getAllPartners(isAdmin);

    // Return complete partner objects for both frontend and admin.
    res.status(200).json({
      success: true,
      data: partners,
    });
  } catch (error) {
    next(error);
  }
};

exports.createPartner = async (req, res, next) => {
  try {
    const { name, logo, website, isActive } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Partner name is required",
      });
    }

    const partner = await partnerService.createPartner({
      name: name.trim(),
      logo: logo || null,
      website: website?.trim() || null,
      isActive: isActive !== undefined ? isActive : true,
    });

    res.status(201).json({
      success: true,
      message: "Partner created successfully",
      data: partner,
    });
  } catch (error) {
    next(error);
  }
};

exports.updatePartner = async (req, res, next) => {
  try {
    const { name, logo, website, isActive } = req.body;

    const updateData = {};

    if (name !== undefined) updateData.name = name.trim();
    if (logo !== undefined) updateData.logo = logo;
    if (website !== undefined) updateData.website = website.trim();
    if (isActive !== undefined) updateData.isActive = isActive;

    const partner = await partnerService.updatePartner(
      req.params.id,
      updateData,
    );

    if (!partner) {
      return res.status(404).json({
        success: false,
        message: "Partner not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Partner updated successfully",
      data: partner,
    });
  } catch (error) {
    next(error);
  }
};

exports.deletePartner = async (req, res, next) => {
  try {
    const deleted = await partnerService.deletePartner(req.params.id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Partner not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Partner deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};
