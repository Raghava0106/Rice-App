import { createContext, useContext, useState, useCallback } from "react";
import api from "../api/axios.js";
import { useAuth } from "./AuthContext.jsx";

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const [cart, setCart] = useState([]);

  const fetchCart = useCallback(async () => {
    if (!user) return setCart([]);
    try {
      const { data } = await api.get("/orders/cart");
      setCart(data.cart);
    } catch {
      setCart([]);
    }
  }, [user]);

  const addToCart = async (productId, variantLabel, quantity = 1) => {
    const { data } = await api.post("/orders/cart", { productId, variantLabel, quantity });
    setCart(data.cart);
  };

  const removeFromCart = async (itemId) => {
    const { data } = await api.delete(`/orders/cart/${itemId}`);
    setCart(data.cart);
  };

  const updateQuantity = async (itemId, quantity) => {
    const { data } = await api.patch(`/orders/cart/${itemId}`, { quantity });
    setCart(data.cart);
  };

  const cartTotal = cart.reduce((sum, item) => {
    const variant = item.product?.variants?.find((v) => v.label === item.variantLabel);
    return sum + (variant ? variant.price * item.quantity : 0);
  }, 0);

  return (
    <CartContext.Provider
      value={{ cart, fetchCart, addToCart, removeFromCart, updateQuantity, cartTotal }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
