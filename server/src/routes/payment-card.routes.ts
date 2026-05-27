import { Router } from "express";
import {
  createPaymentCardController,
  deletePaymentCardController,
  getMyPaymentCardsController,
  setDefaultPaymentCardController,
} from "../controllers/payment-card.controller.js";

const paymentCardRoutes = Router();

paymentCardRoutes.get("/me", getMyPaymentCardsController);
paymentCardRoutes.post("/", createPaymentCardController);
paymentCardRoutes.patch("/:cardId/default", setDefaultPaymentCardController);
paymentCardRoutes.delete("/:cardId", deletePaymentCardController);

export default paymentCardRoutes;
