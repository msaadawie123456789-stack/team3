import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const loggedInUser = await login(email, password);
      if (loggedInUser?.role === "admin") {
        navigate("/admin");
      } else {
        navigate("/");
      }
    } catch (err) {
      setError(err.message || "فشل تسجيل الدخول");
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (demoEmail, demoPass) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setError("");
  };

  return (
    <div className="container">
      <div className="form-box">
        <h1 className="page-title" style={{ marginBottom: 6 }}>تسجيل الدخول</h1>
        <p className="muted" style={{ marginBottom: 16 }}>
          أدخل بريدك الإلكتروني وكلمة المرور للوصول إلى حسابك
        </p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">البريد الإلكتروني</label>
            <input
              id="email"
              type="email"
              className="input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">كلمة المرور</label>
            <input
              id="password"
              type="password"
              className="input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: "100%" }} disabled={submitting}>
            {submitting ? "جاري الدخول..." : "دخول"}
          </button>
        </form>

        <div className="quick-box">
          <strong>بيانات تجريبية سريعة (بعد تشغيل npm run seed):</strong>
          <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap" }}>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => fillDemo("admin@platform.local", "Admin@123456")}
            >
              تعبئة حساب الأدمن
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => fillDemo("customer@platform.local", "Customer@123456")}
            >
              تعبئة حساب العميل
            </button>
          </div>
        </div>

        <p className="muted" style={{ marginTop: 14, textAlign: "center" }}>
          ليس لديك حساب؟ <Link to="/register" style={{ color: "var(--primary)", fontWeight: 600 }}>إنشاء حساب جديد</Link>
        </p>
      </div>
    </div>
  );
}
