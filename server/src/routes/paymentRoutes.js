import express from "express";
import { createPaymentOrder, verifyPayment, placeCodOrder } from "../controllers/paymentController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.use(protect);

router.post("/create-order", createPaymentOrder);
router.post("/verify", verifyPayment);
router.post("/cod", placeCodOrder);

export default router;
