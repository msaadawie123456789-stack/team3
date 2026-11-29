import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await register({ name, email, phone, password });
      navigate("/");
    } catch (err) {
      setError(err.message || "تعذر إنشاء الحساب");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container">
      <div className="form-box">
        <h1 className="page-title" style={{ marginBottom: 6 }}>إنشاء حساب جديد</h1>
        <p className="muted" style={{ marginBottom: 16 }}>
          سجّل حساب عميل جديد لطلب المنتجات وحجز الخدمات
        </p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="name">الاسم الكامل</label>
            <input
              id="name"
              type="text"
              className="input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="reg-email">البريد الإلكتروني</label>
            <input
              id="reg-email"
              type="email"
              className="input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="phone">رقم الهاتف</label>
            <input
              id="phone"
              type="text"
              className="input"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+201000000000"
            />
          </div>

          <div className="form-group">
            <label htmlFor="reg-password">كلمة المرور (6 أحرف فأكثر)</label>
            <input
              id="reg-password"
              type="password"
              className="input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={6}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: "100%" }} disabled={submitting}>
            {submitting ? "جاري التسجيل..." : "إنشاء الحساب"}
          </button>
        </form>

        <p className="muted" style={{ marginTop: 14, textAlign: "center" }}>
          لديك حساب بالفعل؟ <Link to="/login" style={{ color: "var(--primary)", fontWeight: 600 }}>تسجيل الدخول</Link>
        </p>
      </div>
    </div>
  );
}
