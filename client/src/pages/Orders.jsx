import { useEffect, useState } from "react";
import api from "../api/axios.js";

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/orders/my-orders").then(({ data }) => {
      setOrders(data.orders);
      setLoading(false);
    });
  }, []);

  if (loading) return <p className="p-10 text-center text-gray-500">Loading orders...</p>;

  if (orders.length === 0) {
    return <p className="max-w-3xl mx-auto px-6 py-16 text-center text-gray-500">You haven't placed any orders yet.</p>;
  }

  return (
    <div className="max-w-3xl mx-auto px-6 py-10">
      <h1 className="text-2xl font-bold text-paddy-800 mb-6">My Orders</h1>
      <div className="space-y-4">
        {orders.map((order) => (
          <div key={order._id} className="bg-white rounded-xl shadow-sm p-5">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-gray-500">Order #{order._id.slice(-8)}</span>
              <span className="text-xs font-medium bg-paddy-100 text-paddy-800 px-2 py-1 rounded-full capitalize">
                {order.orderStatus}
              </span>
            </div>
            {order.items.map((item, i) => (
              <p key={i} className="text-sm text-gray-700">
                {item.name} ({item.variantLabel}) × {item.quantity} — ₹{item.price * item.quantity}
              </p>
            ))}
            <div className="border-t mt-3 pt-3 flex justify-between text-sm">
              <span>Payment: <span className="capitalize">{order.paymentMethod}</span> ({order.paymentStatus})</span>
              <span className="font-bold text-paddy-800">Total: ₹{order.totalAmount}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
