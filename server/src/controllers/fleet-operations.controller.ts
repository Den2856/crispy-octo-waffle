import type { NextFunction, Request, Response } from "express";
import { getAuthenticatedUser } from "../services/auth.service.js";
import {
  checkFleetVehicleAvailability,
  checkVehicleAvailability,
  createAvailabilityBlock,
  createDamageReport,
  createLocation,
  createMaintenanceRecord,
  createRentalAddon,
  deleteAvailabilityBlock,
  getAvailabilityBlocks,
  getDamageReports,
  getLocations,
  getMaintenanceRecords,
  getRentalAddons,
  updateAvailabilityBlock,
  updateDamageReport,
  updateLocation,
  updateMaintenanceRecord,
  updateRentalAddon,
} from "../services/fleet-operations.service.js";
import { resolveLocale } from "../types/locale.js";

function getBooleanQuery(value: unknown): boolean {
  return value === "true" || value === true;
}

export async function getLocationsController(
  request: Request,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const locations = await getLocations(resolveLocale(request.query.locale), {
      includeInactive: getBooleanQuery(request.query.includeInactive),
    });

    response.status(200).json({
      success: true,
      data: locations,
    });
  } catch (error) {
    next(error);
  }
}

export async function createLocationController(
  request: Request,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = await getAuthenticatedUser(request);
    const location = await createLocation(request.body, user, resolveLocale(request.body.locale));

    response.status(201).json({
      success: true,
      data: location,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateLocationController(
  request: Request,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = await getAuthenticatedUser(request);
    const location = await updateLocation(
      String(request.params.locationId || ""),
      request.body,
      user,
      resolveLocale(request.body.locale)
    );

    response.status(200).json({
      success: true,
      data: location,
    });
  } catch (error) {
    next(error);
  }
}

export async function getRentalAddonsController(
  request: Request,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const addons = await getRentalAddons(resolveLocale(request.query.locale), {
      includeInactive: getBooleanQuery(request.query.includeInactive),
    });

    response.status(200).json({
      success: true,
      data: addons,
    });
  } catch (error) {
    next(error);
  }
}

export async function createRentalAddonController(
  request: Request,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = await getAuthenticatedUser(request);
    const addon = await createRentalAddon(request.body, user, resolveLocale(request.body.locale));

    response.status(201).json({
      success: true,
      data: addon,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateRentalAddonController(
  request: Request,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = await getAuthenticatedUser(request);
    const addon = await updateRentalAddon(
      String(request.params.addonId || ""),
      request.body,
      user,
      resolveLocale(request.body.locale)
    );

    response.status(200).json({
      success: true,
      data: addon,
    });
  } catch (error) {
    next(error);
  }
}

export async function checkAvailabilityController(
  request: Request,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const availability = await checkVehicleAvailability({
      vehicleSlug: String(request.query.vehicleSlug || ""),
      pickupDate: String(request.query.pickupDate || ""),
      dropoffDate: String(request.query.dropoffDate || ""),
      locale: resolveLocale(request.query.locale),
    });

    response.status(200).json({
      success: true,
      data: availability,
    });
  } catch (error) {
    next(error);
  }
}

export async function checkFleetAvailabilityController(
  request: Request,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const availability = await checkFleetVehicleAvailability({
      pickupDate: String(request.query.pickupDate || ""),
      dropoffDate: String(request.query.dropoffDate || ""),
    });

    response.status(200).json({
      success: true,
      data: availability,
    });
  } catch (error) {
    next(error);
  }
}

export async function getAvailabilityBlocksController(
  request: Request,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = await getAuthenticatedUser(request);
    const blocks = await getAvailabilityBlocks(user);

    response.status(200).json({
      success: true,
      data: blocks,
    });
  } catch (error) {
    next(error);
  }
}

export async function createAvailabilityBlockController(
  request: Request,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = await getAuthenticatedUser(request);
    const block = await createAvailabilityBlock(request.body, user);

    response.status(201).json({
      success: true,
      data: block,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateAvailabilityBlockController(
  request: Request,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = await getAuthenticatedUser(request);
    const block = await updateAvailabilityBlock(
      String(request.params.blockId || ""),
      request.body,
      user
    );

    response.status(200).json({
      success: true,
      data: block,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteAvailabilityBlockController(
  request: Request,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = await getAuthenticatedUser(request);
    const result = await deleteAvailabilityBlock(String(request.params.blockId || ""), user);

    response.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function getMaintenanceRecordsController(
  request: Request,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = await getAuthenticatedUser(request);
    const records = await getMaintenanceRecords(user);

    response.status(200).json({
      success: true,
      data: records,
    });
  } catch (error) {
    next(error);
  }
}

export async function createMaintenanceRecordController(
  request: Request,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = await getAuthenticatedUser(request);
    const record = await createMaintenanceRecord(request.body, user);

    response.status(201).json({
      success: true,
      data: record,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateMaintenanceRecordController(
  request: Request,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = await getAuthenticatedUser(request);
    const record = await updateMaintenanceRecord(
      String(request.params.maintenanceId || ""),
      request.body,
      user
    );

    response.status(200).json({
      success: true,
      data: record,
    });
  } catch (error) {
    next(error);
  }
}

export async function getDamageReportsController(
  request: Request,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = await getAuthenticatedUser(request);
    const reports = await getDamageReports(user);

    response.status(200).json({
      success: true,
      data: reports,
    });
  } catch (error) {
    next(error);
  }
}

export async function createDamageReportController(
  request: Request,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = await getAuthenticatedUser(request);
    const report = await createDamageReport(request.body, user);

    response.status(201).json({
      success: true,
      data: report,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateDamageReportController(
  request: Request,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = await getAuthenticatedUser(request);
    const report = await updateDamageReport(
      String(request.params.reportId || ""),
      request.body,
      user
    );

    response.status(200).json({
      success: true,
      data: report,
    });
  } catch (error) {
    next(error);
  }
}
