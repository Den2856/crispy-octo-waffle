import { Router } from "express";
import {
  createPaymentController,
  getAdminPaymentsController,
  getBookingPaymentsController,
  getMyPaymentsController,
  updatePaymentController,
} from "../controllers/payment.controller.js";

const paymentRoutes = Router();

paymentRoutes.get("/me", getMyPaymentsController);
paymentRoutes.get("/admin", getAdminPaymentsController);
paymentRoutes.get("/booking/:bookingId", getBookingPaymentsController);
paymentRoutes.patch("/:paymentId", updatePaymentController);
paymentRoutes.post("/", createPaymentController);

export default paymentRoutes;
