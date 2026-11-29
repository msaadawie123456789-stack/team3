import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/client";

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [services, setServices] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([apiRequest("/products"), apiRequest("/services")])
      .then(([prodRes, srvRes]) => {
        if (!active) return;
        setProducts((prodRes.products || prodRes.data || []).slice(0, 3));
        setServices((srvRes.services || srvRes.data || []).slice(0, 3));
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || "تعذر الاتصال بالخادم");
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="container">
      <div className="card" style={{ marginBottom: 24 }}>
        <div>
          <span className="badge">متكامل • Node.js + Express + MongoDB + React</span>
          <h1 className="page-title" style={{ marginTop: 8 }}>
            متجر المنتجات وحجز الخدمات ولوحة التحكم
          </h1>
          <p className="page-subtitle" style={{ marginTop: 6 }}>
            تصفح المنتجات وأضفها للسلة، احجز الخدمات بمواعيدها، وتابع الطلبات والحجوزات من لوحة إدارة كاملة.
          </p>
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <Link to="/products" className="btn btn-primary">
            تصفح المنتجات
          </Link>
          <Link to="/services" className="btn btn-outline">
            حجز خدمة
          </Link>
          <Link to="/admin" className="btn btn-outline">
            لوحة الإدارة
          </Link>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="page-header">
        <h2 className="page-title" style={{ fontSize: "1.2rem" }}>أحدث المنتجات</h2>
        <Link to="/products" className="btn btn-outline btn-sm">عرض الكل</Link>
      </div>
      <div className="grid-3" style={{ marginBottom: 28 }}>
        {products.map((p) => (
          <div key={p.id} className="card">
            <div>
              <span className="badge">{p.category}</span>
              <h3 style={{ marginTop: 8, fontSize: "1.05rem" }}>{p.name}</h3>
              <p className="muted" style={{ marginTop: 4 }}>{p.description}</p>
            </div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span className="price">{p.price} ج.م</span>
              <Link to="/products" className="btn btn-primary btn-sm">تفاصيل</Link>
            </div>
          </div>
        ))}
      </div>

      <div className="page-header">
        <h2 className="page-title" style={{ fontSize: "1.2rem" }}>الخدمات المتاحة</h2>
        <Link to="/services" className="btn btn-outline btn-sm">عرض الكل</Link>
      </div>
      <div className="grid-3">
        {services.map((s) => (
          <div key={s.id} className="card">
            <div>
              <span className="badge badge-warning">{s.durationMinutes} دقيقة</span>
              <h3 style={{ marginTop: 8, fontSize: "1.05rem" }}>{s.name}</h3>
              <p className="muted" style={{ marginTop: 4 }}>{s.description}</p>
            </div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span className="price">{s.price} ج.م</span>
              <Link to="/services" className="btn btn-primary btn-sm">احجز الآن</Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
