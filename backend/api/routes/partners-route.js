const express = require("express");
const router = express.Router();

const partnerController = require("../controllers/partnerController");

// Public and admin list
router
  .route("/")
  .get(partnerController.getPartners)
  .post(partnerController.createPartner);

// Update and delete
router
  .route("/:id")
  .put(partnerController.updatePartner)
  .delete(partnerController.deletePartner);

module.exports = router;
