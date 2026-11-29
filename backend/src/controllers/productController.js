const Product = require("../models/Product");
const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");
const { serializeProduct } = require("../utils/formatters");

const getProducts = asyncHandler(async (req, res) => {
  const { category, search, includeInactive } = req.query;
  const filter = {};

  const allowInactive = includeInactive === "true" && req.user && req.user.role === "admin";
  if (!allowInactive) {
    filter.isActive = true;
  }

  if (category && String(category).trim() && String(category).toLowerCase() !== "all") {
    filter.category = String(category).trim();
  }

  if (search && String(search).trim()) {
    const q = String(search).trim();
    filter.$or = [
      { name: { $regex: q, $options: "i" } },
      { description: { $regex: q, $options: "i" } },
      { category: { $regex: q, $options: "i" } },
    ];
  }

  const products = await Product.find(filter).sort({ createdAt: -1 });
  const items = products.map(serializeProduct);

  res.status(200).json({
    success: true,
    count: items.length,
    products: items,
    data: items,
  });
});

const getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    throw new ApiError(404, "Product not found.");
  }

  const serialized = serializeProduct(product);
  res.status(200).json({
    success: true,
    product: serialized,
    data: serialized,
  });
});

const createProduct = asyncHandler(async (req, res) => {
  const { name, description, price, stock, category, image, isActive } = req.body;

  const product = await Product.create({
    name: String(name).trim(),
    description: description !== undefined ? String(description).trim() : "",
    price: Number(price),
    stock: stock !== undefined ? Number(stock) : 0,
    category: category && String(category).trim() ? String(category).trim() : "general",
    image: image !== undefined ? String(image).trim() : "",
    isActive: isActive !== undefined ? Boolean(isActive) : true,
  });

  const serialized = serializeProduct(product);
  res.status(201).json({
    success: true,
    message: "Product created successfully.",
    product: serialized,
    data: serialized,
  });
});

const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    throw new ApiError(404, "Product not found.");
  }

  const allowed = ["name", "description", "price", "stock", "category", "image", "isActive"];
  for (const key of allowed) {
    if (req.body[key] !== undefined) {
      product[key] = req.body[key];
    }
  }

  await product.save();
  const serialized = serializeProduct(product);

  res.status(200).json({
    success: true,
    message: "Product updated successfully.",
    product: serialized,
    data: serialized,
  });
});

const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) {
    throw new ApiError(404, "Product not found.");
  }

  res.status(200).json({
    success: true,
    message: "Product deleted successfully.",
    id: String(req.params.id),
  });
});

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
