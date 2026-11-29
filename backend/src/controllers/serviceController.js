const Service = require("../models/Service");
const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");
const { serializeService } = require("../utils/formatters");

const getServices = asyncHandler(async (req, res) => {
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

  const services = await Service.find(filter).sort({ createdAt: -1 });
  const items = services.map(serializeService);

  res.status(200).json({
    success: true,
    count: items.length,
    services: items,
    data: items,
  });
});

const getServiceById = asyncHandler(async (req, res) => {
  const service = await Service.findById(req.params.id);
  if (!service) {
    throw new ApiError(404, "Service not found.");
  }

  const serialized = serializeService(service);
  res.status(200).json({
    success: true,
    service: serialized,
    data: serialized,
  });
});

const createService = asyncHandler(async (req, res) => {
  const { name, description, price, durationMinutes, duration, category, image, isActive } = req.body;
  const rawDuration = durationMinutes !== undefined ? durationMinutes : duration;
  const resolvedDuration = rawDuration !== undefined ? Number(rawDuration) : 60;

  if (Number.isNaN(resolvedDuration) || resolvedDuration < 5) {
    throw new ApiError(422, "Service duration must be at least 5 minutes.");
  }

  const service = await Service.create({
    name: String(name).trim(),
    description: description !== undefined ? String(description).trim() : "",
    price: Number(price),
    durationMinutes: resolvedDuration,
    category: category && String(category).trim() ? String(category).trim() : "general",
    image: image !== undefined ? String(image).trim() : "",
    isActive: isActive !== undefined ? Boolean(isActive) : true,
  });

  const serialized = serializeService(service);
  res.status(201).json({
    success: true,
    message: "Service created successfully.",
    service: serialized,
    data: serialized,
  });
});

const updateService = asyncHandler(async (req, res) => {
  const service = await Service.findById(req.params.id);
  if (!service) {
    throw new ApiError(404, "Service not found.");
  }

  if (req.body.durationMinutes === undefined && req.body.duration !== undefined) {
    req.body.durationMinutes = Number(req.body.duration);
  }

  const allowed = ["name", "description", "price", "durationMinutes", "category", "image", "isActive"];
  for (const key of allowed) {
    if (req.body[key] !== undefined) {
      service[key] = req.body[key];
    }
  }

  await service.save();
  const serialized = serializeService(service);

  res.status(200).json({
    success: true,
    message: "Service updated successfully.",
    service: serialized,
    data: serialized,
  });
});

const deleteService = asyncHandler(async (req, res) => {
  const service = await Service.findByIdAndDelete(req.params.id);
  if (!service) {
    throw new ApiError(404, "Service not found.");
  }

  res.status(200).json({
    success: true,
    message: "Service deleted successfully.",
    id: String(req.params.id),
  });
});

module.exports = {
  getServices,
  getServiceById,
  createService,
  updateService,
  deleteService,
};
