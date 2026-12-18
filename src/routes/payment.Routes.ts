import { Router } from "express";
import {
  initiatePayment,
  verifyPaymentStatus,
  getPayments,
} from "../controllers/payment.controller";
import { auth } from "../middleware/auth";

const router = Router();

router.post("/initialize", auth, initiatePayment);
router.get("/verify/:reference", auth, verifyPaymentStatus);
router.get("/", auth, getPayments);
export default router;