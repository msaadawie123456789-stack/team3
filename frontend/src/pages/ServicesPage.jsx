import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function ServicesPage() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [services, setServices] = useState([]);
  const [selectedService, setSelectedService] = useState(null);
  const [bookingDate, setBookingDate] = useState("");
  const [timeSlot, setTimeSlot] = useState("12:00");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    apiRequest("/services")
      .then((res) => {
        if (!active) return;
        setServices(res.services || res.data || []);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || "تعذر تحميل الخدمات");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const openBooking = (service) => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    setSelectedService(service);
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split("T")[0];
    setBookingDate(tomorrow);
    setTimeSlot("12:00");
    setNotes("");
    setError("");
    setSuccess("");
  };

  const submitBooking = async (e) => {
    e.preventDefault();
    if (!selectedService) return;
    setError("");
    setSuccess("");
    setSubmitting(true);
    try {
      await apiRequest("/bookings", {
        method: "POST",
        body: {
          serviceId: selectedService.id,
          bookingDate,
          timeSlot,
          notes,
        },
      });
      setSuccess(`تم تأكيد إرسال حجز خدمة "${selectedService.name}" بنجاح.`);
      setSelectedService(null);
    } catch (err) {
      setError(err.message || "تعذر إتمام الحجز");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1 className="page-title">الخدمات وحجز المواعيد</h1>
          <p className="page-subtitle">اختر الخدمة المناسبة وحدد التاريخ والوقت</p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {selectedService && (
        <div className="card" style={{ marginBottom: 24 }}>
          <h2 style={{ fontSize: "1.15rem" }}>حجز خدمة: {selectedService.name}</h2>
          <form onSubmit={submitBooking} style={{ marginTop: 10 }}>
            <div className="grid-3">
              <div className="form-group">
                <label htmlFor="b-date">تاريخ الحجز</label>
                <input
                  id="b-date"
                  type="date"
                  className="input"
                  value={bookingDate}
                  onChange={(e) => setBookingDate(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="b-time">الوقت</label>
                <input
                  id="b-time"
                  type="text"
                  className="input"
                  value={timeSlot}
                  onChange={(e) => setTimeSlot(e.target.value)}
                  placeholder="14:00"
                />
              </div>
              <div className="form-group">
                <label htmlFor="b-notes">ملاحظات</label>
                <input
                  id="b-notes"
                  type="text"
                  className="input"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="أي تفاصيل إضافية..."
                />
              </div>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? "جاري الحجز..." : "تأكيد الحجز"}
              </button>
              <button type="button" className="btn btn-outline" onClick={() => setSelectedService(null)}>
                إلغاء
              </button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="empty-state">جاري تحميل الخدمات...</div>
      ) : services.length === 0 ? (
        <div className="empty-state">لا توجد خدمات متاحة حاليًا.</div>
      ) : (
        <div className="grid-3">
          {services.map((service) => (
            <div key={service.id} className="card">
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                  <span className="badge">{service.category}</span>
                  <span className="badge badge-warning">{service.durationMinutes} دقيقة</span>
                </div>
                <h2 style={{ marginTop: 10, fontSize: "1.1rem" }}>{service.name}</h2>
                <p className="muted" style={{ marginTop: 6 }}>{service.description}</p>
              </div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span className="price">{service.price} ج.م</span>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => openBooking(service)}>
                  احجز الآن
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
