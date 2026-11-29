const Booking = require("../models/Booking");
const Service = require("../models/Service");
const Setting = require("../models/Setting");
const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");
const { serializeBooking } = require("../utils/formatters");

const generateBookingNumber = () => {
  const rand = Math.floor(100000 + Math.random() * 900000);
  return `BKG-${Date.now().toString().slice(-5)}-${rand}`;
};

const createBooking = asyncHandler(async (req, res) => {
  const settings = await Setting.findOne();
  if (settings && settings.bookingEnabled === false) {
    throw new ApiError(400, "Bookings are currently disabled by administration.");
  }

  const serviceId = req.body.serviceId || req.body.service || req.body.id;
  const bookingDateInput = req.body.bookingDate || req.body.date;

  if (!serviceId) {
    throw new ApiError(400, "Service ID is required.");
  }
  if (!bookingDateInput) {
    throw new ApiError(400, "Booking date is required.");
  }

  const parsedDate = new Date(bookingDateInput);
  if (Number.isNaN(parsedDate.getTime())) {
    throw new ApiError(400, "Invalid booking date format.");
  }

  const service = await Service.findById(serviceId);
  if (!service || service.isActive === false) {
    throw new ApiError(404, "Selected service is not available.");
  }

  const booking = await Booking.create({
    bookingNumber: generateBookingNumber(),
    user: req.user._id,
    service: service._id,
    serviceName: service.name,
    price: Number(service.price),
    durationMinutes: Number(service.durationMinutes ?? 60),
    bookingDate: parsedDate,
    timeSlot: req.body.timeSlot || req.body.time ? String(req.body.timeSlot || req.body.time).trim() : "",
    status: "pending",
    notes: req.body.notes ? String(req.body.notes).trim() : "",
  });

  await booking.populate("user", "name email phone");
  const serialized = serializeBooking(booking);

  res.status(201).json({
    success: true,
    message: "Booking created successfully.",
    booking: serialized,
    data: serialized,
  });
});

const getMyBookings = asyncHandler(async (req, res) => {
  const bookings = await Booking.find({ user: req.user._id })
    .populate("user", "name email phone")
    .populate("service", "name price durationMinutes")
    .sort({ bookingDate: 1, createdAt: -1 });

  const items = bookings.map(serializeBooking);
  res.status(200).json({
    success: true,
    count: items.length,
    bookings: items,
    data: items,
  });
});

const getAllBookings = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status && String(req.query.status).toLowerCase() !== "all") {
    filter.status = String(req.query.status).trim();
  }

  const bookings = await Booking.find(filter)
    .populate("user", "name email phone")
    .populate("service", "name price durationMinutes")
    .sort({ bookingDate: 1, createdAt: -1 });

  const items = bookings.map(serializeBooking);
  res.status(200).json({
    success: true,
    count: items.length,
    bookings: items,
    data: items,
  });
});

const updateBookingStatus = asyncHandler(async (req, res) => {
  const status = String(req.body.status || "").trim();
  const allowedStatuses = ["pending", "confirmed", "completed", "cancelled"];
  if (!allowedStatuses.includes(status)) {
    throw new ApiError(400, `Invalid status. Allowed: ${allowedStatuses.join(", ")}`);
  }

  const booking = await Booking.findById(req.params.id)
    .populate("user", "name email phone")
    .populate("service", "name price durationMinutes");

  if (!booking) {
    throw new ApiError(404, "Booking not found.");
  }

  booking.status = status;
  await booking.save();

  const serialized = serializeBooking(booking);
  res.status(200).json({
    success: true,
    message: "Booking status updated successfully.",
    booking: serialized,
    data: serialized,
  });
});

module.exports = {
  createBooking,
  getMyBookings,
  getAllBookings,
  updateBookingStatus,
};
