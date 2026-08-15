import { Link } from "react-router-dom";

export default function ProductCard({ product }) {
  const lowestPrice = Math.min(...product.variants.map((v) => v.price));

  return (
    <Link
      to={`/products/${product._id}`}
      className="bg-white rounded-xl shadow-sm hover:shadow-lg transition p-4 flex flex-col"
    >
      <div className="h-40 bg-paddy-50 rounded-lg flex items-center justify-center text-5xl mb-3">
        🌾
      </div>
      <h3 className="font-semibold text-paddy-800">{product.name}</h3>
      <p className="text-xs text-gray-500 mb-1">{product.riceType} • {product.origin}</p>
      <p className="text-sm text-gray-600 line-clamp-2 flex-1">{product.description}</p>
      <div className="mt-3 flex items-center justify-between">
        <span className="text-paddy-700 font-bold">From ₹{lowestPrice}</span>
        {product.exportGrade && (
          <span className="text-xs bg-paddy-100 text-paddy-700 px-2 py-0.5 rounded-full">
            Export Grade
          </span>
        )}
      </div>
    </Link>
  );
}
