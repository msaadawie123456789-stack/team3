import React, { useEffect, useState } from "react";
import { apiRequest } from "../api/client";
import { useCart } from "../context/CartContext";

export default function ProductsPage() {
  const { addToCart } = useCart();
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [addedId, setAddedId] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (category && category !== "all") params.set("category", category);

    apiRequest(`/products?${params.toString()}`)
      .then((res) => {
        if (!active) return;
        setProducts(res.products || res.data || []);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || "تعذر تحميل المنتجات");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [search, category]);

  const handleAdd = (product) => {
    addToCart(product, 1);
    setAddedId(product.id);
    setTimeout(() => setAddedId(""), 1500);
  };

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1 className="page-title">المنتجات</h1>
          <p className="page-subtitle">اختر المنتجات وأضفها إلى سلة الطلبات</p>
        </div>
      </div>

      <div className="toolbar">
        <input
          type="text"
          className="input"
          placeholder="ابحث عن منتج..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select className="select" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="all">كل الفئات</option>
          <option value="electronics">إلكترونيات</option>
          <option value="home">منزل ومكتب</option>
          <option value="general">عام</option>
        </select>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="empty-state">جاري تحميل المنتجات...</div>
      ) : products.length === 0 ? (
        <div className="empty-state">لا توجد منتجات مطابقة حاليًا.</div>
      ) : (
        <div className="grid-3">
          {products.map((product) => (
            <div key={product.id} className="card">
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                  <span className="badge">{product.category}</span>
                  <span className="muted">المخزون: {product.stock}</span>
                </div>
                <h2 style={{ marginTop: 10, fontSize: "1.1rem" }}>{product.name}</h2>
                <p className="muted" style={{ marginTop: 6 }}>{product.description}</p>
              </div>

              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                <span className="price">{product.price} ج.م</span>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={product.stock <= 0}
                  onClick={() => handleAdd(product)}
                >
                  {product.stock <= 0
                    ? "نفد المخزون"
                    : addedId === product.id
                    ? "تمت الإضافة ✓"
                    : "أضف للسلة"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
