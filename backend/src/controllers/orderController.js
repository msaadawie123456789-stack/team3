const Order = require("../models/Order");
const Product = require("../models/Product");
const Setting = require("../models/Setting");
const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");
const { serializeOrder } = require("../utils/formatters");

const generateOrderNumber = () => {
  const rand = Math.floor(100000 + Math.random() * 900000);
  return `ORD-${Date.now().toString().slice(-5)}-${rand}`;
};

const createOrder = asyncHandler(async (req, res) => {
  const settings = await Setting.findOne();
  if (settings && settings.ordersEnabled === false) {
    throw new ApiError(400, "Orders are currently disabled by administration.");
  }

  const rawItems = req.body.items;
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    throw new ApiError(400, "Order items are required.");
  }

  const normalizedItems = [];
  let totalAmount = 0;

  for (const item of rawItems) {
    const productId = item.productId || item.product || item.id;
    const quantity = Number(item.quantity ?? 1);

    if (!productId || Number.isNaN(quantity) || quantity < 1) {
      throw new ApiError(400, "Each order item must include a valid product ID and quantity >= 1.");
    }

    const product = await Product.findById(productId);
    if (!product || product.isActive === false) {
      throw new ApiError(404, `Product not available: ${productId}`);
    }

    if (product.stock < quantity) {
      throw new ApiError(400, `Insufficient stock for "${product.name}". Available: ${product.stock}`);
    }

    product.stock -= quantity;
    await product.save();

    const unitPrice = Number(product.price);
    totalAmount += unitPrice * quantity;

    normalizedItems.push({
      product: product._id,
      name: product.name,
      price: unitPrice,
      quantity,
    });
  }

  const order = await Order.create({
    orderNumber: generateOrderNumber(),
    user: req.user._id,
    items: normalizedItems,
    totalAmount,
    status: "pending",
    shippingAddress: req.body.shippingAddress ? String(req.body.shippingAddress).trim() : "",
    notes: req.body.notes ? String(req.body.notes).trim() : "",
  });

  await order.populate("user", "name email phone");
  const serialized = serializeOrder(order);

  res.status(201).json({
    success: true,
    message: "Order placed successfully.",
    order: serialized,
    data: serialized,
  });
});

const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id })
    .populate("user", "name email phone")
    .sort({ createdAt: -1 });

  const items = orders.map(serializeOrder);
  res.status(200).json({
    success: true,
    count: items.length,
    orders: items,
    data: items,
  });
});

const getAllOrders = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status && String(req.query.status).toLowerCase() !== "all") {
    filter.status = String(req.query.status).trim();
  }

  const orders = await Order.find(filter)
    .populate("user", "name email phone")
    .sort({ createdAt: -1 });

  const items = orders.map(serializeOrder);
  res.status(200).json({
    success: true,
    count: items.length,
    orders: items,
    data: items,
  });
});

const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate("user", "name email phone");
  if (!order) {
    throw new ApiError(404, "Order not found.");
  }

  const isOwner = order.user && String(order.user._id) === String(req.user._id);
  if (!isOwner && req.user.role !== "admin") {
    throw new ApiError(403, "Not authorized to view this order.");
  }

  const serialized = serializeOrder(order);
  res.status(200).json({
    success: true,
    order: serialized,
    data: serialized,
  });
});

const updateOrderStatus = asyncHandler(async (req, res) => {
  const status = String(req.body.status || "").trim();
  const allowedStatuses = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"];
  if (!allowedStatuses.includes(status)) {
    throw new ApiError(400, `Invalid status. Allowed: ${allowedStatuses.join(", ")}`);
  }

  const order = await Order.findById(req.params.id).populate("user", "name email phone");
  if (!order) {
    throw new ApiError(404, "Order not found.");
  }

  order.status = status;
  await order.save();

  const serialized = serializeOrder(order);
  res.status(200).json({
    success: true,
    message: "Order status updated successfully.",
    order: serialized,
    data: serialized,
  });
});

module.exports = {
  createOrder,
  getMyOrders,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
};
