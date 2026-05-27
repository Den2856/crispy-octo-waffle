import { Router } from "express";
import {
  getAdminSettingsController,
  getPublicSettingsController,
  updateAdminSettingsController,
} from "../controllers/settings.controller.js";

const settingsRoutes = Router();

settingsRoutes.get("/public", getPublicSettingsController);
settingsRoutes.get("/admin", getAdminSettingsController);
settingsRoutes.patch("/admin", updateAdminSettingsController);

export default settingsRoutes;
