import { useState } from "react";
import api from "../api/axios.js";

// Requirement #2: capture visitor contact details for follow-up conversations.
export default function LeadForm({ interestedIn = "" }) {
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });
  const [status, setStatus] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setStatus(null);
    try {
      await api.post("/leads", { ...form, interestedIn });
      setStatus({ type: "success", msg: "Thanks! We'll reach out to you shortly." });
      setForm({ name: "", email: "", phone: "", message: "" });
    } catch (err) {
      setStatus({ type: "error", msg: err.response?.data?.message || "Something went wrong." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-md p-6 space-y-4 max-w-md">
      <h3 className="text-lg font-semibold text-paddy-800">Interested? Let's talk.</h3>
      <input
        name="name" value={form.name} onChange={handleChange} required
        placeholder="Your name"
        className="w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-paddy-400"
      />
      <input
        name="email" type="email" value={form.email} onChange={handleChange} required
        placeholder="Your email"
        className="w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-paddy-400"
      />
      <input
        name="phone" value={form.phone} onChange={handleChange}
        placeholder="Phone (optional)"
        className="w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-paddy-400"
      />
      <textarea
        name="message" value={form.message} onChange={handleChange}
        placeholder="Tell us what you're looking for (bulk order, export quantity, etc.)"
        rows={3}
        className="w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-paddy-400"
      />
      <button
        type="submit" disabled={submitting}
        className="w-full bg-paddy-600 hover:bg-paddy-700 text-white font-medium py-2 rounded-md transition disabled:opacity-50"
      >
        {submitting ? "Sending..." : "Send Enquiry"}
      </button>
      {status && (
        <p className={status.type === "success" ? "text-green-600 text-sm" : "text-red-600 text-sm"}>
          {status.msg}
        </p>
      )}
    </form>
  );
}
