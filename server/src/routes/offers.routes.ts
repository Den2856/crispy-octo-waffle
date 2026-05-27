import { Router } from "express";
import {
  createAdminPromoCodeController,
  deleteAdminPromoCodeController,
  getAdminPromoCodesController,
  getOfferBySlugController,
  getOffersController,
  updateAdminPromoCodeController,
  validatePromoCodeController,
} from "../controllers/offers.controller.js";

const offersRoutes = Router();

offersRoutes.get("/admin", getAdminPromoCodesController);
offersRoutes.post("/admin", createAdminPromoCodeController);
offersRoutes.patch("/admin/:offerId", updateAdminPromoCodeController);
offersRoutes.delete("/admin/:offerId", deleteAdminPromoCodeController);
offersRoutes.post("/validate", validatePromoCodeController);
offersRoutes.get("/", getOffersController);
offersRoutes.get("/:slug", getOfferBySlugController);

export default offersRoutes;
