import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export default function CartPage() {
  const { items, updateQuantity, removeFromCart, clearCart, totalAmount } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [shippingAddress, setShippingAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    if (items.length === 0) return;

    setError("");
    setSuccess("");
    setSubmitting(true);

    try {
      await apiRequest("/orders", {
        method: "POST",
        body: {
          items: items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
          })),
          shippingAddress,
          notes,
        },
      });
      clearCart();
      setShippingAddress("");
      setNotes("");
      setSuccess("تم إرسال طلبك بنجاح! يمكنك متابعته من صفحة طلباتي وحجوزاتي.");
    } catch (err) {
      setError(err.message || "تعذر إرسال الطلب");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container">
      <div className="page-header">
        <h1 className="page-title">سلة المشتريات</h1>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {items.length === 0 ? (
        <div className="empty-state">السلة فارغة حاليًا. أضف منتجات من صفحة المنتجات.</div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 20 }}>
          <div className="card" style={{ justifyContent: "flex-start", padding: 0 }}>
            {items.map((item) => (
              <div key={item.productId} className="cart-item">
                <div>
                  <strong>{item.name}</strong>
                  <div className="muted">{item.price} ج.م للقطعة</div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                  >
                    -
                  </button>
                  <span>{item.quantity}</span>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                  >
                    +
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => removeFromCart(item.productId)}
                  >
                    حذف
                  </button>
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={handleCheckout} className="card" style={{ justifyContent: "flex-start" }}>
            <h2 style={{ fontSize: "1.15rem" }}>إتمام الطلب</h2>
            <div className="form-group">
              <label htmlFor="address">عنوان التوصيل</label>
              <input
                id="address"
                type="text"
                className="input"
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
                placeholder="المدينة، الشارع، رقم المبنى..."
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="order-notes">ملاحظات الطلب</label>
              <textarea
                id="order-notes"
                className="textarea"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="أي تعليمات إضافية..."
              />
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 14 }}>
              <strong>الإجمالي:</strong>
              <span className="price">{totalAmount} ج.م</span>
            </div>

            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? "جاري تأكيد الطلب..." : "تأكيد الطلب"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
