import { Router } from "express";
import {
  getPlatformServiceBySlugController,
  getPlatformServicesController,
} from "../controllers/platform-services.controller.js";

const platformServicesRoutes = Router();

platformServicesRoutes.get("/", getPlatformServicesController);
platformServicesRoutes.get("/:slug", getPlatformServiceBySlugController);

export default platformServicesRoutes;
