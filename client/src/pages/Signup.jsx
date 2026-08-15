import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await signup(form);
      navigate("/products");
    } catch (err) {
      setError(err.response?.data?.message || "Signup failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-16 bg-white p-8 rounded-xl shadow-md">
      <h2 className="text-2xl font-bold text-paddy-800 mb-2">Create your account</h2>
      <p className="text-sm text-gray-500 mb-6">
        Sign up once you've found the rice bags that fit your budget — it only takes a minute.
      </p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          required placeholder="Full name"
          value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-paddy-400"
        />
        <input
          type="email" required placeholder="Email"
          value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
          className="w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-paddy-400"
        />
        <input
          placeholder="Phone"
          value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })}
          className="w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-paddy-400"
        />
        <input
          type="password" required placeholder="Password (min. 8 characters)"
          value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}
          className="w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-paddy-400"
        />
        {error && <p className="text-red-600 text-sm">{error}</p>}
        <button
          type="submit" disabled={loading}
          className="w-full bg-paddy-600 hover:bg-paddy-700 text-white font-medium py-2 rounded-md transition disabled:opacity-50"
        >
          {loading ? "Creating account..." : "Sign Up"}
        </button>
      </form>
      <p className="text-sm text-gray-500 mt-4">
        Already have an account?{" "}
        <Link to="/login" className="text-paddy-700 font-medium">
          Sign in
        </Link>
      </p>
    </div>
  );
}
