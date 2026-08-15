import express from "express";
import {
  getCart,
  addToCart,
  removeFromCart,
  updateCartItem,
  getMyOrders,
  getAllOrders,
  updateOrderStatus,
} from "../controllers/orderController.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = express.Router();

router.use(protect); // everything below requires sign-in

router.get("/cart", getCart);
router.post("/cart", addToCart);
router.patch("/cart/:itemId", updateCartItem);
router.delete("/cart/:itemId", removeFromCart);

router.get("/my-orders", getMyOrders);
router.get("/all", adminOnly, getAllOrders);
router.patch("/:id/status", adminOnly, updateOrderStatus);

export default router;
