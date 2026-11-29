import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { totalCount } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <NavLink to="/" className="brand">
          منصة المنتجات والخدمات
        </NavLink>

        <nav className="nav-links">
          <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
            الرئيسية
          </NavLink>
          <NavLink to="/products" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
            المنتجات
          </NavLink>
          <NavLink to="/services" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
            الخدمات والحجز
          </NavLink>
          <NavLink to="/cart" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
            السلة ({totalCount})
          </NavLink>

          {isAuthenticated && (
            <NavLink to="/my-account" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
              طلباتي وحجوزاتي
            </NavLink>
          )}

          {isAdmin && (
            <NavLink to="/admin" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
              لوحة الإدارة
            </NavLink>
          )}
        </nav>

        <div className="nav-actions">
          {isAuthenticated ? (
            <>
              <span className="muted">مرحبًا، {user?.name}</span>
              <button type="button" className="btn btn-outline btn-sm" onClick={handleLogout}>
                خروج
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className="btn btn-primary btn-sm">
                تسجيل الدخول
              </NavLink>
              <NavLink to="/register" className="btn btn-outline btn-sm">
                حساب جديد
              </NavLink>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
