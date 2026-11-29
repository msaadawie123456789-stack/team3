const mongoose = require("mongoose");

const settingSchema = new mongoose.Schema(
  {
    siteName: {
      type: String,
      trim: true,
      default: "Platform",
    },
    supportEmail: {
      type: String,
      trim: true,
      default: "support@platform.local",
    },
    supportPhone: {
      type: String,
      trim: true,
      default: "",
    },
    currency: {
      type: String,
      trim: true,
      default: "EGP",
    },
    taxRate: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    bookingEnabled: {
      type: Boolean,
      default: true,
    },
    ordersEnabled: {
      type: Boolean,
      default: true,
    },
    maintenanceMode: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Setting", settingSchema);
