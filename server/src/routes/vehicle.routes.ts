import { Router } from "express";
import {
  getFeaturedVehiclesController,
  getVehicleBySlugController,
  getVehiclesController,
} from "../controllers/vehicle.controller.js";

const vehicleRoutes = Router();

vehicleRoutes.get("/", getVehiclesController);
vehicleRoutes.get("/featured", getFeaturedVehiclesController);
vehicleRoutes.get("/:slug", getVehicleBySlugController);

export default vehicleRoutes;
