const express = require("express");
const { body, param } = require("express-validator");
const {
  createOrder,
  getMyOrders,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
} = require("../controllers/orderController");
const { protect, requireAdmin } = require("../middleware/auth");
const validate = require("../middleware/validate");

const router = express.Router();

router.post(
  "/",
  protect,
  [body("items").isArray({ min: 1 }).withMessage("Order items array is required"), validate],
  createOrder
);

router.get("/my", protect, getMyOrders);
router.get("/", protect, requireAdmin, getAllOrders);

router.get(
  "/:id",
  protect,
  [param("id").isMongoId().withMessage("Invalid order ID"), validate],
  getOrderById
);

router.patch(
  "/:id/status",
  protect,
  requireAdmin,
  [
    param("id").isMongoId().withMessage("Invalid order ID"),
    body("status").trim().notEmpty().withMessage("Status is required"),
    validate,
  ],
  updateOrderStatus
);

router.put(
  "/:id/status",
  protect,
  requireAdmin,
  [
    param("id").isMongoId().withMessage("Invalid order ID"),
    body("status").trim().notEmpty().withMessage("Status is required"),
    validate,
  ],
  updateOrderStatus
);

router.patch(
  "/:id",
  protect,
  requireAdmin,
  [param("id").isMongoId().withMessage("Invalid order ID"), validate],
  updateOrderStatus
);

module.exports = router;
