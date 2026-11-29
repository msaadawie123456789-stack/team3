import React, { useEffect, useState } from "react";
import { apiRequest } from "../api/client";

const statusLabel = {
  pending: "قيد الانتظار",
  confirmed: "مؤكد",
  processing: "جاري التجهيز",
  shipped: "تم الشحن",
  delivered: "تم التسليم",
  completed: "مكتمل",
  cancelled: "ملغي",
};

export default function MyAccountPage() {
  const [orders, setOrders] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([apiRequest("/orders/my"), apiRequest("/bookings/my")])
      .then(([ordRes, bkgRes]) => {
        if (!active) return;
        setOrders(ordRes.orders || ordRes.data || []);
        setBookings(bkgRes.bookings || bkgRes.data || []);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || "تعذر تحميل بيانات حسابك");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1 className="page-title">طلباتي وحجوزاتي</h1>
          <p className="page-subtitle">متابعة حالة طلبات المنتجات وحجوزات الخدمات</p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="empty-state">جاري التحميل...</div>
      ) : (
        <>
          <h2 style={{ fontSize: "1.15rem", marginBottom: 12 }}>الطلبات ({orders.length})</h2>
          <div className="table-wrap" style={{ marginBottom: 28 }}>
            <table>
              <thead>
                <tr>
                  <th>رقم الطلب</th>
                  <th>العناصر</th>
                  <th>الإجمالي</th>
                  <th>الحالة</th>
                </tr>
              </thead>
              <tbody>
                {orders.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="muted">لا توجد طلبات حتى الآن</td>
                  </tr>
                ) : (
                  orders.map((ord) => (
                    <tr key={ord.id}>
                      <td>{ord.orderNumber}</td>
                      <td>{(ord.items || []).map((i) => `${i.name} × ${i.quantity}`).join("، ")}</td>
                      <td>{ord.totalAmount} ج.م</td>
                      <td>
                        <span className="badge">{statusLabel[ord.status] || ord.status}</span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <h2 style={{ fontSize: "1.15rem", marginBottom: 12 }}>الحجوزات ({bookings.length})</h2>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>رقم الحجز</th>
                  <th>الخدمة</th>
                  <th>التاريخ والوقت</th>
                  <th>السعر</th>
                  <th>الحالة</th>
                </tr>
              </thead>
              <tbody>
                {bookings.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="muted">لا توجد حجوزات حتى الآن</td>
                  </tr>
                ) : (
                  bookings.map((bkg) => (
                    <tr key={bkg.id}>
                      <td>{bkg.bookingNumber}</td>
                      <td>{bkg.serviceName}</td>
                      <td>
                        {new Date(bkg.bookingDate).toLocaleDateString("ar-EG")} {bkg.timeSlot || ""}
                      </td>
                      <td>{bkg.price} ج.م</td>
                      <td>
                        <span className="badge badge-warning">{statusLabel[bkg.status] || bkg.status}</span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
