import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";

export default function Cart() {
  const { cart, removeFromCart, updateQuantity, cartTotal } = useCart();
  const navigate = useNavigate();

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-16 text-center">
        <p className="text-gray-500 mb-4">Your cart is empty.</p>
        <Link to="/products" className="text-paddy-700 font-medium">Browse rice products →</Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-6 py-10">
      <h1 className="text-2xl font-bold text-paddy-800 mb-6">Your Cart</h1>
      <div className="space-y-4">
        {cart.map((item) => {
          const variant = item.product?.variants?.find((v) => v.label === item.variantLabel);
          return (
            <div key={item._id} className="bg-white rounded-lg shadow-sm p-4 flex items-center justify-between">
              <div>
                <p className="font-semibold text-paddy-800">{item.product?.name}</p>
                <p className="text-sm text-gray-500">{item.variantLabel} • ₹{variant?.price} each</p>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="number" min={1} value={item.quantity}
                  onChange={(e) => updateQuantity(item._id, Number(e.target.value))}
                  className="w-16 border rounded-md px-2 py-1"
                />
                <span className="font-medium w-20 text-right">₹{(variant?.price || 0) * item.quantity}</span>
                <button onClick={() => removeFromCart(item._id)} className="text-red-500 text-sm hover:underline">
                  Remove
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-8 flex items-center justify-between border-t pt-6">
        <span className="text-xl font-bold text-paddy-800">Total: ₹{cartTotal}</span>
        <button
          onClick={() => navigate("/checkout")}
          className="bg-paddy-600 hover:bg-paddy-700 text-white font-medium px-6 py-2.5 rounded-md transition"
        >
          Proceed to Checkout
        </button>
      </div>
    </div>
  );
}
