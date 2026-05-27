import { Router } from "express";
import {
  checkAvailabilityController,
  checkFleetAvailabilityController,
  createAvailabilityBlockController,
  createDamageReportController,
  createLocationController,
  createMaintenanceRecordController,
  createRentalAddonController,
  deleteAvailabilityBlockController,
  getAvailabilityBlocksController,
  getDamageReportsController,
  getLocationsController,
  getMaintenanceRecordsController,
  getRentalAddonsController,
  updateAvailabilityBlockController,
  updateDamageReportController,
  updateLocationController,
  updateMaintenanceRecordController,
  updateRentalAddonController,
} from "../controllers/fleet-operations.controller.js";

const fleetOperationsRoutes = Router();

fleetOperationsRoutes.get("/locations", getLocationsController);
fleetOperationsRoutes.post("/admin/locations", createLocationController);
fleetOperationsRoutes.patch("/admin/locations/:locationId", updateLocationController);

fleetOperationsRoutes.get("/addons", getRentalAddonsController);
fleetOperationsRoutes.post("/admin/addons", createRentalAddonController);
fleetOperationsRoutes.patch("/admin/addons/:addonId", updateRentalAddonController);

fleetOperationsRoutes.get("/availability/fleet", checkFleetAvailabilityController);
fleetOperationsRoutes.get("/availability", checkAvailabilityController);
fleetOperationsRoutes.get("/admin/availability-blocks", getAvailabilityBlocksController);
fleetOperationsRoutes.post("/admin/availability-blocks", createAvailabilityBlockController);
fleetOperationsRoutes.patch("/admin/availability-blocks/:blockId", updateAvailabilityBlockController);
fleetOperationsRoutes.delete("/admin/availability-blocks/:blockId", deleteAvailabilityBlockController);

fleetOperationsRoutes.get("/admin/maintenance-records", getMaintenanceRecordsController);
fleetOperationsRoutes.post("/admin/maintenance-records", createMaintenanceRecordController);
fleetOperationsRoutes.patch("/admin/maintenance-records/:maintenanceId", updateMaintenanceRecordController);

fleetOperationsRoutes.get("/admin/damage-reports", getDamageReportsController);
fleetOperationsRoutes.post("/admin/damage-reports", createDamageReportController);
fleetOperationsRoutes.patch("/admin/damage-reports/:reportId", updateDamageReportController);

export default fleetOperationsRoutes;
