import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/axios.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";
import LeadForm from "../components/LeadForm.jsx";

export default function ProductDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { addToCart, fetchCart } = useCart();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [selectedVariant, setSelectedVariant] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    api.get(`/products/${id}`).then(({ data }) => {
      setProduct(data.product);
      setSelectedVariant(data.product.variants[0]?.label || "");
    });
  }, [id]);

  const handleAddToCart = async () => {
    if (!user) {
      navigate("/login"); // requirement #8: must sign in to add to cart
      return;
    }
    try {
      await addToCart(product._id, selectedVariant, quantity);
      await fetchCart();
      setMsg("Added to cart!");
    } catch (err) {
      setMsg(err.response?.data?.message || "Could not add to cart.");
    }
  };

  if (!product) return <p className="p-10 text-center text-gray-500">Loading...</p>;

  const variant = product.variants.find((v) => v.label === selectedVariant);

  return (
    <div className="max-w-5xl mx-auto px-6 py-10 grid md:grid-cols-2 gap-10">
      <div className="h-72 bg-paddy-50 rounded-xl flex items-center justify-center text-8xl">🌾</div>

      <div>
        <h1 className="text-3xl font-bold text-paddy-800">{product.name}</h1>
        <p className="text-gray-500 mb-4">{product.riceType} • {product.origin}</p>
        <p className="text-gray-700 mb-6">{product.description}</p>

        <label className="block text-sm font-medium text-gray-700 mb-1">Bag size</label>
        <select
          value={selectedVariant} onChange={(e) => setSelectedVariant(e.target.value)}
          className="border rounded-md px-3 py-2 mb-4 w-full sm:w-60"
        >
          {product.variants.map((v) => (
            <option key={v.label} value={v.label} disabled={v.stock === 0}>
              {v.label} — ₹{v.price} {v.stock === 0 ? "(Out of stock)" : ""}
            </option>
          ))}
        </select>

        <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
        <input
          type="number" min={1} max={variant?.stock || 1} value={quantity}
          onChange={(e) => setQuantity(Number(e.target.value))}
          className="border rounded-md px-3 py-2 mb-6 w-24"
        />

        <div className="flex items-center gap-4 mb-2">
          <span className="text-2xl font-bold text-paddy-700">
            ₹{variant ? variant.price * quantity : 0}
          </span>
          <button
            onClick={handleAddToCart}
            className="bg-paddy-600 hover:bg-paddy-700 text-white font-medium px-6 py-2.5 rounded-md transition"
          >
            Add to Cart
          </button>
        </div>
        {msg && <p className="text-sm text-paddy-700 mb-6">{msg}</p>}

        <div className="mt-8">
          <LeadForm interestedIn={product.name} />
        </div>
      </div>
    </div>
  );
}
