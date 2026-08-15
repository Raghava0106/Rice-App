import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios.js";
import ProductCard from "../components/ProductCard.jsx";
import LeadForm from "../components/LeadForm.jsx";

export default function Home() {
  const [featured, setFeatured] = useState([]);

  useEffect(() => {
    api.get("/products").then(({ data }) => setFeatured(data.products.slice(0, 4)));
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-paddy-800 to-paddy-600 text-wheat py-20 px-6 text-center">
        <h1 className="text-4xl md:text-5xl font-bold mb-4">Premium Rice, Grown for the World</h1>
        <p className="max-w-2xl mx-auto text-paddy-50 mb-8">
          From our fields to your table — trusted rice exports and imports, including Basmati,
          Sona Masoori, Ponni and more. Bulk and retail orders welcome.
        </p>
        <Link
          to="/products"
          className="bg-white text-paddy-800 font-semibold px-6 py-3 rounded-lg hover:bg-paddy-50 transition"
        >
          Browse Our Rice Catalog
        </Link>
      </section>

      {/* Featured products */}
      <section className="max-w-6xl mx-auto px-6 py-14">
        <h2 className="text-2xl font-bold text-paddy-800 mb-6">Popular Varieties</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {featured.map((p) => (
            <ProductCard key={p._id} product={p} />
          ))}
        </div>
      </section>

      {/* Lead capture / marketing conversion section */}
      <section className="bg-paddy-50 py-14 px-6">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-10 items-center">
          <div>
            <h2 className="text-2xl font-bold text-paddy-800 mb-3">
              Looking for bulk export quantities?
            </h2>
            <p className="text-gray-600">
              Whether you're a retailer, distributor, or importer, tell us what you need and
              our team will personally reach out to discuss pricing, quality certificates,
              and shipping.
            </p>
          </div>
          <LeadForm interestedIn="General enquiry (homepage)" />
        </div>
      </section>
    </div>
  );
}
