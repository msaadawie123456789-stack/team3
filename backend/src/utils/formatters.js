const serializeUser = (user) => ({
  id: String(user._id),
  name: user.name,
  email: user.email,
  phone: user.phone || "",
  role: user.role,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

const serializeProduct = (product) => ({
  id: String(product._id),
  name: product.name,
  description: product.description || "",
  price: Number(product.price),
  stock: Number(product.stock ?? 0),
  category: product.category || "general",
  image: product.image || "",
  isActive: product.isActive !== false,
  createdAt: product.createdAt,
  updatedAt: product.updatedAt,
});

const serializeService = (service) => ({
  id: String(service._id),
  name: service.name,
  description: service.description || "",
  price: Number(service.price),
  durationMinutes: Number(service.durationMinutes ?? service.duration ?? 60),
  duration: Number(service.durationMinutes ?? service.duration ?? 60),
  category: service.category || "general",
  image: service.image || "",
  isActive: service.isActive !== false,
  createdAt: service.createdAt,
  updatedAt: service.updatedAt,
});

const serializeOrder = (order) => ({
  id: String(order._id),
  orderNumber: order.orderNumber,
  user:
    order.user && typeof order.user === "object"
      ? {
          id: String(order.user._id),
          name: order.user.name,
          email: order.user.email,
          phone: order.user.phone || "",
        }
      : order.user,
  items: (order.items || []).map((item) => ({
    product:
      item.product && typeof item.product === "object"
        ? {
            id: String(item.product._id),
            name: item.product.name,
            image: item.product.image || "",
          }
        : item.product,
    name: item.name,
    price: Number(item.price),
    quantity: Number(item.quantity),
    subtotal: Number(item.price) * Number(item.quantity),
  })),
  totalAmount: Number(order.totalAmount),
  status: order.status,
  shippingAddress: order.shippingAddress || "",
  notes: order.notes || "",
  createdAt: order.createdAt,
  updatedAt: order.updatedAt,
});

const serializeBooking = (booking) => ({
  id: String(booking._id),
  bookingNumber: booking.bookingNumber,
  user:
    booking.user && typeof booking.user === "object"
      ? {
          id: String(booking.user._id),
          name: booking.user.name,
          email: booking.user.email,
          phone: booking.user.phone || "",
        }
      : booking.user,
  service:
    booking.service && typeof booking.service === "object"
      ? {
          id: String(booking.service._id),
          name: booking.service.name,
          price: Number(booking.service.price),
          durationMinutes: Number(booking.service.durationMinutes ?? 60),
        }
      : booking.service,
  serviceName: booking.serviceName,
  price: Number(booking.price),
  durationMinutes: Number(booking.durationMinutes ?? 60),
  bookingDate: booking.bookingDate,
  timeSlot: booking.timeSlot || "",
  status: booking.status,
  notes: booking.notes || "",
  createdAt: booking.createdAt,
  updatedAt: booking.updatedAt,
});

const serializeSettings = (settings) => ({
  id: String(settings._id),
  siteName: settings.siteName,
  supportEmail: settings.supportEmail,
  supportPhone: settings.supportPhone || "",
  currency: settings.currency || "EGP",
  taxRate: Number(settings.taxRate ?? 0),
  bookingEnabled: settings.bookingEnabled !== false,
  ordersEnabled: settings.ordersEnabled !== false,
  maintenanceMode: Boolean(settings.maintenanceMode),
  updatedAt: settings.updatedAt,
});

module.exports = {
  serializeUser,
  serializeProduct,
  serializeService,
  serializeOrder,
  serializeBooking,
  serializeSettings,
};
