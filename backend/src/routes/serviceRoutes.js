const express = require("express");
const { body, param } = require("express-validator");
const {
  getServices,
  getServiceById,
  createService,
  updateService,
  deleteService,
} = require("../controllers/serviceController");
const { protect, requireAdmin, attachUserIfPresent } = require("../middleware/auth");
const validate = require("../middleware/validate");

const router = express.Router();

router.get("/", attachUserIfPresent, getServices);
router.get("/:id", [param("id").isMongoId().withMessage("Invalid service ID"), validate], getServiceById);

router.post(
  "/",
  protect,
  requireAdmin,
  [
    body("name").trim().notEmpty().withMessage("Service name is required"),
    body("price").isFloat({ min: 0 }).withMessage("Price must be a non-negative number"),
    validate,
  ],
  createService
);

router.put(
  "/:id",
  protect,
  requireAdmin,
  [param("id").isMongoId().withMessage("Invalid service ID"), validate],
  updateService
);

router.patch(
  "/:id",
  protect,
  requireAdmin,
  [param("id").isMongoId().withMessage("Invalid service ID"), validate],
  updateService
);

router.delete(
  "/:id",
  protect,
  requireAdmin,
  [param("id").isMongoId().withMessage("Invalid service ID"), validate],
  deleteService
);

module.exports = router;
