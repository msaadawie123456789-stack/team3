const express = require("express");
const { body, param } = require("express-validator");
const {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} = require("../controllers/productController");
const { protect, requireAdmin, attachUserIfPresent } = require("../middleware/auth");
const validate = require("../middleware/validate");

const router = express.Router();

router.get("/", attachUserIfPresent, getProducts);
router.get("/:id", [param("id").isMongoId().withMessage("Invalid product ID"), validate], getProductById);

router.post(
  "/",
  protect,
  requireAdmin,
  [
    body("name").trim().notEmpty().withMessage("Product name is required"),
    body("price").isFloat({ min: 0 }).withMessage("Price must be a non-negative number"),
    body("stock").optional().isInt({ min: 0 }).withMessage("Stock must be a non-negative integer"),
    validate,
  ],
  createProduct
);

router.put(
  "/:id",
  protect,
  requireAdmin,
  [param("id").isMongoId().withMessage("Invalid product ID"), validate],
  updateProduct
);

router.patch(
  "/:id",
  protect,
  requireAdmin,
  [param("id").isMongoId().withMessage("Invalid product ID"), validate],
  updateProduct
);

router.delete(
  "/:id",
  protect,
  requireAdmin,
  [param("id").isMongoId().withMessage("Invalid product ID"), validate],
  deleteProduct
);

module.exports = router;
