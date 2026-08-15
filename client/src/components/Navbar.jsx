import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cart } = useCart();
  const navigate = useNavigate();
  const itemCount = cart.reduce((n, i) => n + i.quantity, 0);

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <nav className="bg-paddy-800 text-wheat px-6 py-4 flex items-center justify-between shadow-md sticky top-0 z-50">
      <Link to="/" className="text-xl font-bold tracking-wide flex items-center gap-2">
        🌾 Golden Grain Exports
      </Link>
      <div className="flex items-center gap-6 text-sm font-medium">
        <Link to="/products" className="hover:text-paddy-100 transition">Rice Catalog</Link>
        <Link to="/contact" className="hover:text-paddy-100 transition">Enquire</Link>

        {user && (
          <Link to="/cart" className="relative hover:text-paddy-100 transition">
            Cart
            {itemCount > 0 && (
              <span className="absolute -top-2 -right-3 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                {itemCount}
              </span>
            )}
          </Link>
        )}

        {user ? (
          <>
            <Link to="/orders" className="hover:text-paddy-100 transition">My Orders</Link>
            <span className="text-paddy-100">Hi, {user.name.split(" ")[0]}</span>
            <button
              onClick={handleLogout}
              className="bg-paddy-600 hover:bg-paddy-700 px-3 py-1.5 rounded-md transition"
            >
              Sign out
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="hover:text-paddy-100 transition">Sign In</Link>
            <Link
              to="/signup"
              className="bg-paddy-600 hover:bg-paddy-700 px-3 py-1.5 rounded-md transition"
            >
              Sign Up
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}
