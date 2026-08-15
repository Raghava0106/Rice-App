import { useEffect, useState } from "react";
import api from "../api/axios.js";
import ProductCard from "../components/ProductCard.jsx";

const RICE_TYPES = ["Basmati", "Sona Masoori", "Ponni", "Idli Rice", "Brown Rice", "Jasmine", "Other"];

export default function Products() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [riceType, setRiceType] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchProducts = async () => {
    setLoading(true);
    const params = {};
    if (search) params.search = search;
    if (riceType) params.riceType = riceType;
    const { data } = await api.get("/products", { params });
    setProducts(data.products);
    setLoading(false);
  };

  useEffect(() => {
    const timer = setTimeout(fetchProducts, 300); // debounce search
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, riceType]);

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <h1 className="text-2xl font-bold text-paddy-800 mb-6">Our Rice Catalog</h1>

      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <input
          value={search} onChange={(e) => setSearch(e.target.value)}
          placeholder="Search rice by name or type..."
          className="flex-1 border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-paddy-400"
        />
        <select
          value={riceType} onChange={(e) => setRiceType(e.target.value)}
          className="border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-paddy-400"
        >
          <option value="">All types</option>
          {RICE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>

      {loading ? (
        <p className="text-gray-500">Loading rice products...</p>
      ) : products.length === 0 ? (
        <p className="text-gray-500">No products match your search.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {products.map((p) => <ProductCard key={p._id} product={p} />)}
        </div>
      )}
    </div>
  );
}
