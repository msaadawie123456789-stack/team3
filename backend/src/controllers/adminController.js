const User = require("../models/User");
const Product = require("../models/Product");
const Service = require("../models/Service");
const Order = require("../models/Order");
const Booking = require("../models/Booking");
const Setting = require("../models/Setting");
const asyncHandler = require("../utils/asyncHandler");
const { serializeUser, serializeSettings } = require("../utils/formatters");

const getOverviewStats = asyncHandler(async (req, res) => {
  const [
    totalProducts,
    totalServices,
    totalOrders,
    totalBookings,
    totalCustomers,
    orders,
    bookings,
  ] = await Promise.all([
    Product.countDocuments(),
    Service.countDocuments(),
    Order.countDocuments(),
    Booking.countDocuments(),
    User.countDocuments({ role: "customer" }),
    Order.find({ status: { $ne: "cancelled" } }).select("totalAmount status"),
    Booking.find({ status: { $ne: "cancelled" } }).select("price status"),
  ]);

  const ordersRevenue = orders.reduce((acc, o) => acc + Number(o.totalAmount || 0), 0);
  const bookingsRevenue = bookings.reduce((acc, b) => acc + Number(b.price || 0), 0);
  const totalRevenue = ordersRevenue + bookingsRevenue;

  const stats = {
    totalProducts,
    totalServices,
    totalOrders,
    totalBookings,
    totalCustomers,
    ordersRevenue,
    bookingsRevenue,
    totalRevenue,
  };

  res.status(200).json({
    success: true,
    stats,
    data: stats,
  });
});

const getCustomers = asyncHandler(async (req, res) => {
  const filter = { role: "customer" };
  if (req.query.search && String(req.query.search).trim()) {
    const q = String(req.query.search).trim();
    filter.$or = [
      { name: { $regex: q, $options: "i" } },
      { email: { $regex: q, $options: "i" } },
      { phone: { $regex: q, $options: "i" } },
    ];
  }

  const customers = await User.find(filter).select("-password").sort({ createdAt: -1 });
  const items = customers.map(serializeUser);

  res.status(200).json({
    success: true,
    count: items.length,
    customers: items,
    data: items,
  });
});

const getOrCreateSettingsDoc = async () => {
  let doc = await Setting.findOne();
  if (!doc) {
    doc = await Setting.create({
      siteName: "Platform",
      supportEmail: "support@platform.local",
      supportPhone: "",
      currency: "EGP",
      taxRate: 0,
      bookingEnabled: true,
      ordersEnabled: true,
      maintenanceMode: false,
    });
  }
  return doc;
};

const getSettings = asyncHandler(async (req, res) => {
  const doc = await getOrCreateSettingsDoc();
  const serialized = serializeSettings(doc);
  res.status(200).json({
    success: true,
    settings: serialized,
    data: serialized,
  });
});

const updateSettings = asyncHandler(async (req, res) => {
  const doc = await getOrCreateSettingsDoc();
  const allowed = [
    "siteName",
    "supportEmail",
    "supportPhone",
    "currency",
    "taxRate",
    "bookingEnabled",
    "ordersEnabled",
    "maintenanceMode",
  ];

  for (const key of allowed) {
    if (req.body[key] !== undefined) {
      doc[key] = req.body[key];
    }
  }

  await doc.save();
  const serialized = serializeSettings(doc);

  res.status(200).json({
    success: true,
    message: "Settings updated successfully.",
    settings: serialized,
    data: serialized,
  });
});

module.exports = {
  getOverviewStats,
  getCustomers,
  getSettings,
  updateSettings,
};
