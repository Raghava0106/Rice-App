import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";

// Loads the Razorpay checkout script once, on demand
const loadRazorpayScript = () =>
  new Promise((resolve) => {
    if (document.getElementById("razorpay-sdk")) return resolve(true);
    const script = document.createElement("script");
    script.id = "razorpay-sdk";
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

export default function Checkout() {
  const { user, refreshUser } = useAuth();
  const { cart, cartTotal, fetchCart } = useCart();
  const navigate = useNavigate();

  const [newAddress, setNewAddress] = useState({
    fullName: user?.name || "", phone: "", line1: "", line2: "", city: "", state: "", pincode: "",
  });
  const [selectedAddressId, setSelectedAddressId] = useState(user?.addresses?.[0]?._id || "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [processing, setProcessing] = useState(false);

  const handleSaveAddress = async () => {
    setSaving(true);
    setError("");
    try {
      const { data } = await api.post("/auth/address", newAddress);
      await refreshUser();
      const latest = data.addresses[data.addresses.length - 1];
      setSelectedAddressId(latest._id);
    } catch (err) {
      setError(err.response?.data?.message || "Could not save address.");
    } finally {
      setSaving(false);
    }
  };

  const handleRazorpayPay = async () => {
    if (!selectedAddressId) return setError("Please add or select a delivery address.");
    setProcessing(true);
    setError("");
    try {
      const { data } = await api.post("/payments/create-order", { addressId: selectedAddressId });
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) throw new Error("Payment gateway failed to load. Check your connection.");

      const options = {
        key: data.keyId,
        amount: data.amount,
        currency: data.currency,
        name: "Golden Grain Exports",
        description: "Rice order payment",
        order_id: data.razorpayOrderId,
        handler: async (response) => {
          await api.post("/payments/verify", { orderId: data.orderId, ...response });
          await fetchCart();
          navigate("/orders");
        },
        prefill: { name: user.name, email: user.email },
        theme: { color: "#476b1e" },
      };
      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Payment could not be started.");
    } finally {
      setProcessing(false);
    }
  };

  const handleCod = async () => {
    if (!selectedAddressId) return setError("Please add or select a delivery address.");
    setProcessing(true);
    setError("");
    try {
      await api.post("/payments/cod", { addressId: selectedAddressId });
      await fetchCart();
      navigate("/orders");
    } catch (err) {
      setError(err.response?.data?.message || "Could not place order.");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-6 py-10">
      <h1 className="text-2xl font-bold text-paddy-800 mb-6">Checkout</h1>

      <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
        <h2 className="font-semibold text-paddy-800 mb-3">Delivery Address</h2>

        {user?.addresses?.length > 0 && (
          <div className="space-y-2 mb-4">
            {user.addresses.map((a) => (
              <label key={a._id} className="flex items-start gap-2 border rounded-md p-3 cursor-pointer">
                <input
                  type="radio" name="address" checked={selectedAddressId === a._id}
                  onChange={() => setSelectedAddressId(a._id)}
                />
                <span className="text-sm">
                  {a.fullName}, {a.line1}, {a.line2 && `${a.line2}, `}{a.city}, {a.state} - {a.pincode}
                  <br />📞 {a.phone}
                </span>
              </label>
            ))}
          </div>
        )}

        <details>
          <summary className="text-paddy-700 text-sm cursor-pointer mb-3">+ Add a new address</summary>
          <div className="grid grid-cols-2 gap-3 mt-3">
            {["fullName", "phone", "line1", "line2", "city", "state", "pincode"].map((field) => (
              <input
                key={field} placeholder={field} value={newAddress[field]}
                onChange={(e) => setNewAddress({ ...newAddress, [field]: e.target.value })}
                className="border rounded-md px-3 py-2 col-span-1"
              />
            ))}
          </div>
          <button
            onClick={handleSaveAddress} disabled={saving}
            className="mt-3 bg-paddy-100 text-paddy-800 px-4 py-2 rounded-md text-sm hover:bg-paddy-200"
          >
            {saving ? "Saving..." : "Save Address"}
          </button>
        </details>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
        <h2 className="font-semibold text-paddy-800 mb-3">Order Summary</h2>
        {cart.map((item) => (
          <div key={item._id} className="flex justify-between text-sm py-1">
            <span>{item.product?.name} ({item.variantLabel}) × {item.quantity}</span>
          </div>
        ))}
        <div className="border-t mt-3 pt-3 flex justify-between font-bold text-paddy-800">
          <span>Total</span><span>₹{cartTotal}</span>
        </div>
      </div>

      {error && <p className="text-red-600 text-sm mb-4">{error}</p>}

      <div className="flex flex-col sm:flex-row gap-3">
        <button
          onClick={handleRazorpayPay} disabled={processing}
          className="flex-1 bg-paddy-600 hover:bg-paddy-700 text-white font-medium py-3 rounded-md transition disabled:opacity-50"
        >
          {processing ? "Processing..." : "Pay Online (Razorpay)"}
        </button>
        <button
          onClick={handleCod} disabled={processing}
          className="flex-1 border border-paddy-600 text-paddy-700 font-medium py-3 rounded-md hover:bg-paddy-50 transition disabled:opacity-50"
        >
          Cash on Delivery
        </button>
      </div>
    </div>
  );
}
