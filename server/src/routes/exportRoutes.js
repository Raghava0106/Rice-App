import express from "express";
import { exportLeads, exportOrders } from "../controllers/exportController.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = express.Router();

router.get("/leads", protect, adminOnly, exportLeads);
router.get("/orders", protect, adminOnly, exportOrders);

export default router;
