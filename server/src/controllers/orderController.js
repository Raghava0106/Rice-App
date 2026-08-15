import Order from "../models/Order.js";
import Product from "../models/Product.js";
import User from "../models/User.js";

// ---- Cart (stored on the user document) ----

export const getCart = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate("cart.product");
    res.json({ cart: user.cart });
  } catch (err) {
    next(err);
  }
};

export const addToCart = async (req, res, next) => {
  try {
    const { productId, variantLabel, quantity = 1 } = req.body;
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: "Product not found." });

    const variant = product.variants.find((v) => v.label === variantLabel);
    if (!variant) return res.status(400).json({ message: "Invalid bag size selected." });
    if (variant.stock < quantity) {
      return res.status(400).json({ message: `Only ${variant.stock} bags of ${variantLabel} left in stock.` });
    }

    const user = await User.findById(req.user._id);
    const existing = user.cart.find(
      (item) => item.product.toString() === productId && item.variantLabel === variantLabel
    );
    if (existing) {
      existing.quantity += Number(quantity);
    } else {
      user.cart.push({ product: productId, variantLabel, quantity });
    }
    await user.save();
    await user.populate("cart.product");
    res.status(201).json({ cart: user.cart });
  } catch (err) {
    next(err);
  }
};

export const removeFromCart = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    user.cart = user.cart.filter((item) => item._id.toString() !== req.params.itemId);
    await user.save();
    await user.populate("cart.product");
    res.json({ cart: user.cart });
  } catch (err) {
    next(err);
  }
};

export const updateCartItem = async (req, res, next) => {
  try {
    const { quantity } = req.body;
    const user = await User.findById(req.user._id);
    const item = user.cart.id(req.params.itemId);
    if (!item) return res.status(404).json({ message: "Cart item not found." });
    item.quantity = quantity;
    await user.save();
    await user.populate("cart.product");
    res.json({ cart: user.cart });
  } catch (err) {
    next(err);
  }
};

// ---- Orders ----

export const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ orders });
  } catch (err) {
    next(err);
  }
};

// Admin: view + update all orders (for fulfilment)
export const getAllOrders = async (req, res, next) => {
  try {
    const orders = await Order.find().populate("user", "name email").sort({ createdAt: -1 });
    res.json({ orders });
  } catch (err) {
    next(err);
  }
};

export const updateOrderStatus = async (req, res, next) => {
  try {
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { orderStatus: req.body.orderStatus },
      { new: true }
    );
    if (!order) return res.status(404).json({ message: "Order not found." });
    res.json({ order });
  } catch (err) {
    next(err);
  }
};
