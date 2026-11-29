import React, { useEffect, useState, useCallback } from "react";
import { apiRequest } from "../api/client";

export default function AdminDashboardPage() {
  const [tab, setTab] = useState("overview");
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [services, setServices] = useState([]);
  const [orders, setOrders] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [settings, setSettings] = useState({
    siteName: "",
    supportEmail: "",
    supportPhone: "",
    currency: "EGP",
    taxRate: 0,
    bookingEnabled: true,
    ordersEnabled: true,
    maintenanceMode: false,
  });

  const [prodForm, setProdForm] = useState({
    name: "",
    description: "",
    price: "",
    stock: "10",
    category: "electronics",
  });

  const [srvForm, setSrvForm] = useState({
    name: "",
    description: "",
    price: "",
    durationMinutes: "60",
    category: "technical",
  });

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [ovRes, prRes, srRes, orRes, bkRes, cuRes, stRes] = await Promise.all([
        apiRequest("/admin/overview"),
        apiRequest("/products?includeInactive=true"),
        apiRequest("/services?includeInactive=true"),
        apiRequest("/orders"),
        apiRequest("/bookings"),
        apiRequest("/admin/customers"),
        apiRequest("/admin/settings"),
      ]);

      setStats(ovRes.stats || ovRes.data || null);
      setProducts(prRes.products || prRes.data || []);
      setServices(srRes.services || srRes.data || []);
      setOrders(orRes.orders || orRes.data || []);
      setBookings(bkRes.bookings || bkRes.data || []);
      setCustomers(cuRes.customers || cuRes.data || []);
      if (stRes.settings || stRes.data) {
        setSettings(stRes.settings || stRes.data);
      }
    } catch (err) {
      setError(err.message || "تعذر تحميل بيانات لوحة الإدارة");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const notify = (msg) => {
    setMessage(msg);
    setError("");
  };

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    try {
      await apiRequest("/products", {
        method: "POST",
        body: {
          ...prodForm,
          price: Number(prodForm.price),
          stock: Number(prodForm.stock),
        },
      });
      setProdForm({ name: "", description: "", price: "", stock: "10", category: "electronics" });
      notify("تم إضافة المنتج بنجاح.");
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteProduct = async (id) => {
    try {
      await apiRequest(`/products/${id}`, { method: "DELETE" });
      notify("تم حذف المنتج.");
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCreateService = async (e) => {
    e.preventDefault();
    try {
      await apiRequest("/services", {
        method: "POST",
        body: {
          ...srvForm,
          price: Number(srvForm.price),
          durationMinutes: Number(srvForm.durationMinutes),
        },
      });
      setSrvForm({ name: "", description: "", price: "", durationMinutes: "60", category: "technical" });
      notify("تم إضافة الخدمة بنجاح.");
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteService = async (id) => {
    try {
      await apiRequest(`/services/${id}`, { method: "DELETE" });
      notify("تم حذف الخدمة.");
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleOrderStatus = async (id, status) => {
    try {
      await apiRequest(`/orders/${id}/status`, { method: "PATCH", body: { status } });
      notify("تم تحديث حالة الطلب.");
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleBookingStatus = async (id, status) => {
    try {
      await apiRequest(`/bookings/${id}/status`, { method: "PATCH", body: { status } });
      notify("تم تحديث حالة الحجز.");
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      await apiRequest("/admin/settings", {
        method: "PUT",
        body: {
          ...settings,
          taxRate: Number(settings.taxRate),
        },
      });
      notify("تم حفظ إعدادات المنصة.");
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1 className="page-title">لوحة تحكم الإدارة</h1>
          <p className="page-subtitle">إدارة الإحصائيات والمنتجات والخدمات والطلبات والحجوزات والعملاء والإعدادات</p>
        </div>
        <button type="button" className="btn btn-outline btn-sm" onClick={loadAll}>
          تحديث البيانات
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      <div className="tabs">
        {[
          ["overview", "الإحصائيات"],
          ["products", `المنتجات (${products.length})`],
          ["services", `الخدمات (${services.length})`],
          ["orders", `الطلبات (${orders.length})`],
          ["bookings", `الحجوزات (${bookings.length})`],
          ["customers", `العملاء (${customers.length})`],
          ["settings", "الإعدادات"],
        ].map(([key, label]) => (
          <button
            key={key}
            type="button"
            className={`btn btn-sm ${tab === key ? "btn-primary" : "btn-outline"}`}
            onClick={() => setTab(key)}
          >
            {label}
          </button>
        ))}
      </div>

      {loading && !stats ? (
        <div className="empty-state">جاري تحميل البيانات...</div>
      ) : null}

      {tab === "overview" && stats && (
        <div className="grid-4">
          <div className="stat-card">
            <div className="stat-label">إجمالي الإيرادات</div>
            <div className="stat-value">{stats.totalRevenue} ج.م</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">عدد الطلبات</div>
            <div className="stat-value">{stats.totalOrders}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">عدد الحجوزات</div>
            <div className="stat-value">{stats.totalBookings}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">عدد العملاء</div>
            <div className="stat-value">{stats.totalCustomers}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">عدد المنتجات</div>
            <div className="stat-value">{stats.totalProducts}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">عدد الخدمات</div>
            <div className="stat-value">{stats.totalServices}</div>
          </div>
        </div>
      )}

      {tab === "products" && (
        <>
          <form onSubmit={handleCreateProduct} className="card" style={{ marginBottom: 20 }}>
            <h2 style={{ fontSize: "1.1rem" }}>إضافة منتج جديد</h2>
            <div className="grid-3">
              <div className="form-group">
                <label>اسم المنتج</label>
                <input
                  type="text"
                  className="input"
                  value={prodForm.name}
                  onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>السعر</label>
                <input
                  type="number"
                  step="0.01"
                  className="input"
                  value={prodForm.price}
                  onChange={(e) => setProdForm({ ...prodForm, price: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>المخزون</label>
                <input
                  type="number"
                  className="input"
                  value={prodForm.stock}
                  onChange={(e) => setProdForm({ ...prodForm, stock: e.target.value })}
                  required
                />
              </div>
            </div>
            <div className="grid-3">
              <div className="form-group">
                <label>الفئة</label>
                <input
                  type="text"
                  className="input"
                  value={prodForm.category}
                  onChange={(e) => setProdForm({ ...prodForm, category: e.target.value })}
                />
              </div>
              <div className="form-group" style={{ gridColumn: "span 2" }}>
                <label>الوصف</label>
                <input
                  type="text"
                  className="input"
                  value={prodForm.description}
                  onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })}
                />
              </div>
            </div>
            <button type="submit" className="btn btn-primary btn-sm">حفظ المنتج</button>
          </form>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>الاسم</th>
                  <th>الفئة</th>
                  <th>السعر</th>
                  <th>المخزون</th>
                  <th>إجراءات</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id}>
                    <td>{p.name}</td>
                    <td>{p.category}</td>
                    <td>{p.price} ج.م</td>
                    <td>{p.stock}</td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDeleteProduct(p.id)}
                      >
                        حذف
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === "services" && (
        <>
          <form onSubmit={handleCreateService} className="card" style={{ marginBottom: 20 }}>
            <h2 style={{ fontSize: "1.1rem" }}>إضافة خدمة جديدة</h2>
            <div className="grid-3">
              <div className="form-group">
                <label>اسم الخدمة</label>
                <input
                  type="text"
                  className="input"
                  value={srvForm.name}
                  onChange={(e) => setSrvForm({ ...srvForm, name: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>السعر</label>
                <input
                  type="number"
                  step="0.01"
                  className="input"
                  value={srvForm.price}
                  onChange={(e) => setSrvForm({ ...srvForm, price: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>المدة بالدقائق</label>
                <input
                  type="number"
                  className="input"
                  value={srvForm.durationMinutes}
                  onChange={(e) => setSrvForm({ ...srvForm, durationMinutes: e.target.value })}
                  required
                />
              </div>
            </div>
            <div className="grid-3">
              <div className="form-group">
                <label>الفئة</label>
                <input
                  type="text"
                  className="input"
                  value={srvForm.category}
                  onChange={(e) => setSrvForm({ ...srvForm, category: e.target.value })}
                />
              </div>
              <div className="form-group" style={{ gridColumn: "span 2" }}>
                <label>الوصف</label>
                <input
                  type="text"
                  className="input"
                  value={srvForm.description}
                  onChange={(e) => setSrvForm({ ...srvForm, description: e.target.value })}
                />
              </div>
            </div>
            <button type="submit" className="btn btn-primary btn-sm">حفظ الخدمة</button>
          </form>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>الاسم</th>
                  <th>الفئة</th>
                  <th>المدة</th>
                  <th>السعر</th>
                  <th>إجراءات</th>
                </tr>
              </thead>
              <tbody>
                {services.map((s) => (
                  <tr key={s.id}>
                    <td>{s.name}</td>
                    <td>{s.category}</td>
                    <td>{s.durationMinutes} دقيقة</td>
                    <td>{s.price} ج.م</td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDeleteService(s.id)}
                      >
                        حذف
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === "orders" && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>رقم الطلب</th>
                <th>العميل</th>
                <th>الإجمالي</th>
                <th>الحالة</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((ord) => (
                <tr key={ord.id}>
                  <td>{ord.orderNumber}</td>
                  <td>{ord.user?.name || "عميل"}</td>
                  <td>{ord.totalAmount} ج.م</td>
                  <td>
                    <select
                      className="select"
                      style={{ maxWidth: 160 }}
                      value={ord.status}
                      onChange={(e) => handleOrderStatus(ord.id, e.target.value)}
                    >
                      <option value="pending">pending</option>
                      <option value="confirmed">confirmed</option>
                      <option value="processing">processing</option>
                      <option value="shipped">shipped</option>
                      <option value="delivered">delivered</option>
                      <option value="cancelled">cancelled</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "bookings" && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>رقم الحجز</th>
                <th>العميل</th>
                <th>الخدمة</th>
                <th>التاريخ</th>
                <th>الحالة</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((bkg) => (
                <tr key={bkg.id}>
                  <td>{bkg.bookingNumber}</td>
                  <td>{bkg.user?.name || "عميل"}</td>
                  <td>{bkg.serviceName}</td>
                  <td>{new Date(bkg.bookingDate).toLocaleDateString("ar-EG")}</td>
                  <td>
                    <select
                      className="select"
                      style={{ maxWidth: 160 }}
                      value={bkg.status}
                      onChange={(e) => handleBookingStatus(bkg.id, e.target.value)}
                    >
                      <option value="pending">pending</option>
                      <option value="confirmed">confirmed</option>
                      <option value="completed">completed</option>
                      <option value="cancelled">cancelled</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "customers" && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>الاسم</th>
                <th>البريد الإلكتروني</th>
                <th>الهاتف</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c.id}>
                  <td>{c.name}</td>
                  <td>{c.email}</td>
                  <td>{c.phone || "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "settings" && (
        <form onSubmit={handleSaveSettings} className="card" style={{ maxWidth: 620 }}>
          <h2 style={{ fontSize: "1.1rem" }}>إعدادات المنصة</h2>
          <div className="form-group">
            <label>اسم المنصة</label>
            <input
              type="text"
              className="input"
              value={settings.siteName || ""}
              onChange={(e) => setSettings({ ...settings, siteName: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>بريد الدعم</label>
            <input
              type="email"
              className="input"
              value={settings.supportEmail || ""}
              onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>العملة</label>
            <input
              type="text"
              className="input"
              value={settings.currency || "EGP"}
              onChange={(e) => setSettings({ ...settings, currency: e.target.value })}
            />
          </div>
          <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginBottom: 14 }}>
            <label style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <input
                type="checkbox"
                checked={Boolean(settings.ordersEnabled)}
                onChange={(e) => setSettings({ ...settings, ordersEnabled: e.target.checked })}
              />
              تفعيل الطلبات
            </label>
            <label style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <input
                type="checkbox"
                checked={Boolean(settings.bookingEnabled)}
                onChange={(e) => setSettings({ ...settings, bookingEnabled: e.target.checked })}
              />
              تفعيل الحجوزات
            </label>
          </div>
          <button type="submit" className="btn btn-primary">حفظ الإعدادات</button>
        </form>
      )}
    </div>
  );
}
