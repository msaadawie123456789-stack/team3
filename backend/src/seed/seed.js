require("dotenv").config();
const connectDB = require("../config/db");
const User = require("../models/User");
const Product = require("../models/Product");
const Service = require("../models/Service");
const Order = require("../models/Order");
const Booking = require("../models/Booking");
const Setting = require("../models/Setting");

const seedDatabase = async () => {
  await connectDB();

  const adminEmail = (process.env.ADMIN_EMAIL || "admin@platform.local").toLowerCase().trim();
  const adminPassword = process.env.ADMIN_PASSWORD || "Admin@123456";
  const adminName = process.env.ADMIN_NAME || "Platform Admin";

  let admin = await User.findOne({ email: adminEmail }).select("+password");
  if (!admin) {
    admin = await User.create({
      name: adminName,
      email: adminEmail,
      password: adminPassword,
      phone: "+201000000000",
      role: "admin",
    });
    console.log(`Created Admin user: ${adminEmail}`);
  } else {
    admin.role = "admin";
    admin.password = adminPassword;
    await admin.save();
    console.log(`Synced Admin user: ${adminEmail}`);
  }

  let customer = await User.findOne({ email: "customer@platform.local" }).select("+password");
  if (!customer) {
    customer = await User.create({
      name: "Ahmed Hassan",
      email: "customer@platform.local",
      password: "Customer@123456",
      phone: "+201111111111",
      role: "customer",
    });
    console.log("Created sample Customer: customer@platform.local");
  } else {
    customer.role = "customer";
    customer.password = "Customer@123456";
    await customer.save();
    console.log("Synced sample Customer: customer@platform.local");
  }

  const sampleProducts = [
    {
      name: "Wireless Noise-Cancelling Headphones",
      description: "Over-ear wireless headphones with active noise cancellation and 30-hour battery.",
      price: 3400,
      stock: 25,
      category: "electronics",
      image: "",
      isActive: true,
    },
    {
      name: "Mechanical Gaming Keyboard",
      description: "Compact tactile mechanical keyboard with hot-swappable switches.",
      price: 2150,
      stock: 18,
      category: "electronics",
      image: "",
      isActive: true,
    },
    {
      name: "Ergonomic Desk Lamp",
      description: "Dimmable LED study and workspace lamp with adjustable color temperature.",
      price: 950,
      stock: 40,
      category: "home",
      image: "",
      isActive: true,
    },
  ];

  const createdProducts = [];
  for (const item of sampleProducts) {
    const existing = await Product.findOne({ name: item.name });
    if (existing) {
      createdProducts.push(existing);
    } else {
      createdProducts.push(await Product.create(item));
    }
  }

  const sampleServices = [
    {
      name: "Full System & Hardware Diagnostic",
      description: "Comprehensive checkup, performance tuning, and optimization session.",
      price: 650,
      durationMinutes: 60,
      category: "technical",
      image: "",
      isActive: true,
    },
    {
      name: "1-on-1 Consultation Session",
      description: "Dedicated planning and technical consultation session.",
      price: 800,
      durationMinutes: 45,
      category: "consulting",
      image: "",
      isActive: true,
    },
  ];

  const createdServices = [];
  for (const srv of sampleServices) {
    const existing = await Service.findOne({ name: srv.name });
    if (existing) {
      createdServices.push(existing);
    } else {
      createdServices.push(await Service.create(srv));
    }
  }

  const existingOrder = await Order.findOne({ orderNumber: "ORD-10001-SEED" });
  if (!existingOrder && createdProducts[0]) {
    await Order.create({
      orderNumber: "ORD-10001-SEED",
      user: customer._id,
      items: [
        {
          product: createdProducts[0]._id,
          name: createdProducts[0].name,
          price: createdProducts[0].price,
          quantity: 1,
        },
      ],
      totalAmount: createdProducts[0].price,
      status: "pending",
      shippingAddress: "Alexandria, Egypt",
      notes: "Sample seeded order",
    });
  }

  const existingBooking = await Booking.findOne({ bookingNumber: "BKG-10001-SEED" });
  if (!existingBooking && createdServices[0]) {
    await Booking.create({
      bookingNumber: "BKG-10001-SEED",
      user: customer._id,
      service: createdServices[0]._id,
      serviceName: createdServices[0].name,
      price: createdServices[0].price,
      durationMinutes: createdServices[0].durationMinutes,
      bookingDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      timeSlot: "14:00",
      status: "pending",
      notes: "Sample seeded booking",
    });
  }

  const existingSettings = await Setting.findOne();
  if (!existingSettings) {
    await Setting.create({
      siteName: "Smart Services & Store",
      supportEmail: "support@platform.local",
      supportPhone: "+201000000000",
      currency: "EGP",
      taxRate: 0,
      bookingEnabled: true,
      ordersEnabled: true,
      maintenanceMode: false,
    });
  }

  console.log("Database seeding completed successfully.");
  process.exit(0);
};

seedDatabase().catch((err) => {
  console.error("Seeding failed:", err);
  process.exit(1);
});
