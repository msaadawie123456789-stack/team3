const express = require("express");
const { body, param } = require("express-validator");
const {
  createBooking,
  getMyBookings,
  getAllBookings,
  updateBookingStatus,
} = require("../controllers/bookingController");
const { protect, requireAdmin } = require("../middleware/auth");
const validate = require("../middleware/validate");

const router = express.Router();

router.post("/", protect, createBooking);
router.get("/my", protect, getMyBookings);
router.get("/", protect, requireAdmin, getAllBookings);

router.patch(
  "/:id/status",
  protect,
  requireAdmin,
  [
    param("id").isMongoId().withMessage("Invalid booking ID"),
    body("status").trim().notEmpty().withMessage("Status is required"),
    validate,
  ],
  updateBookingStatus
);

router.put(
  "/:id/status",
  protect,
  requireAdmin,
  [
    param("id").isMongoId().withMessage("Invalid booking ID"),
    body("status").trim().notEmpty().withMessage("Status is required"),
    validate,
  ],
  updateBookingStatus
);

router.patch(
  "/:id",
  protect,
  requireAdmin,
  [param("id").isMongoId().withMessage("Invalid booking ID"), validate],
  updateBookingStatus
);

module.exports = router;
