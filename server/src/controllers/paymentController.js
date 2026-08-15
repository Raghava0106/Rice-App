import Razorpay from "razorpay";
import crypto from "crypto";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import User from "../models/User.js";

// const razorpay = new Razorpay({
//   key_id: process.env.RAZORPAY_KEY_ID,
//   key_secret: process.env.RAZORPAY_KEY_SECRET,
// });

const getRazorpay = () => new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// Step 1: create a Razorpay order for the amount, based on the user's current cart + chosen address
export const createPaymentOrder = async (req, res, next) => {
  try {
    const { addressId } = req.body;
    const user = await User.findById(req.user._id).populate("cart.product");

    if (!user.cart.length) return res.status(400).json({ message: "Your cart is empty." });

    const address = user.addresses.id(addressId);
    if (!address) return res.status(400).json({ message: "Please select a valid delivery address." });

    let totalAmount = 0;
    const items = user.cart.map((item) => {
      const variant = item.product.variants.find((v) => v.label === item.variantLabel);
      const price = variant ? variant.price : 0;
      totalAmount += price * item.quantity;
      return {
        product: item.product._id,
        name: item.product.name,
        variantLabel: item.variantLabel,
        price,
        quantity: item.quantity,
      };
    });

    const order = await Order.create({
      user: user._id,
      items,
      shippingAddress: address,
      totalAmount,
      paymentMethod: "razorpay",
      paymentStatus: "pending",
    });

    const razorpayOrder = await razorpay.orders.create({
      amount: Math.round(totalAmount * 100), // amount in paise
      currency: "INR",
      receipt: order._id.toString(),
    });

    order.razorpayOrderId = razorpayOrder.id;
    await order.save();

    res.status(201).json({
      orderId: order._id,
      razorpayOrderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (err) {
    next(err);
  }
};

// Step 2: verify the payment signature Razorpay returns after checkout completes
export const verifyPayment = async (req, res, next) => {
  try {
    const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({ message: "Payment verification failed." });
    }

    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ message: "Order not found." });

    order.paymentStatus = "paid";
    order.razorpayPaymentId = razorpay_payment_id;
    order.orderStatus = "confirmed";

    // decrement stock now that payment is confirmed
    for (const item of order.items) {
      await Product.updateOne(
        { _id: item.product, "variants.label": item.variantLabel },
        { $inc: { "variants.$.stock": -item.quantity } }
      );
    }

    await order.save();

    // clear the user's cart
    await User.findByIdAndUpdate(order.user, { cart: [] });

    res.json({ message: "Payment verified, order confirmed.", order });
  } catch (err) {
    next(err);
  }
};

// Optional: Cash on Delivery path (common for bulk/local rice orders)
export const placeCodOrder = async (req, res, next) => {
  try {
    const { addressId } = req.body;
    const user = await User.findById(req.user._id).populate("cart.product");
    if (!user.cart.length) return res.status(400).json({ message: "Your cart is empty." });

    const address = user.addresses.id(addressId);
    if (!address) return res.status(400).json({ message: "Please select a valid delivery address." });

    let totalAmount = 0;
    const items = user.cart.map((item) => {
      const variant = item.product.variants.find((v) => v.label === item.variantLabel);
      const price = variant ? variant.price : 0;
      totalAmount += price * item.quantity;
      return {
        product: item.product._id,
        name: item.product.name,
        variantLabel: item.variantLabel,
        price,
        quantity: item.quantity,
      };
    });

    const order = await Order.create({
      user: user._id,
      items,
      shippingAddress: address,
      totalAmount,
      paymentMethod: "cod",
      paymentStatus: "pending",
      orderStatus: "placed",
    });

    for (const item of order.items) {
      await Product.updateOne(
        { _id: item.product, "variants.label": item.variantLabel },
        { $inc: { "variants.$.stock": -item.quantity } }
      );
    }

    await User.findByIdAndUpdate(user._id, { cart: [] });

    res.status(201).json({ message: "Order placed with Cash on Delivery.", order });
  } catch (err) {
    next(err);
  }
};
