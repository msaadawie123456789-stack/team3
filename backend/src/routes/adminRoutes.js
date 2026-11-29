const express = require("express");
const {
  getOverviewStats,
  getCustomers,
  getSettings,
  updateSettings,
} = require("../controllers/adminController");
const { protect, requireAdmin } = require("../middleware/auth");

const router = express.Router();

router.use(protect, requireAdmin);

router.get("/overview", getOverviewStats);
router.get("/stats", getOverviewStats);
router.get("/customers", getCustomers);
router.get("/settings", getSettings);
router.put("/settings", updateSettings);
router.patch("/settings", updateSettings);

module.exports = router;
