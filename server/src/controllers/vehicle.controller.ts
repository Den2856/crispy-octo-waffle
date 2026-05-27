import type { NextFunction, Request, Response } from "express";
import { getFeaturedVehicles, getVehicleBySlug, getVehicles } from "../services/vehicle.service.js";
import { resolveLocale } from "../types/locale.js";

export async function getVehiclesController(
  request: Request,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const locale = resolveLocale(request.query.locale);
    const vehicles = await getVehicles(locale);

    response.status(200).json({
      success: true,
      data: vehicles,
    });
  } catch (error) {
    next(error);
  }
}

export async function getFeaturedVehiclesController(
  request: Request,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const locale = resolveLocale(request.query.locale);
    const vehicles = await getFeaturedVehicles(locale);

    response.status(200).json({
      success: true,
      data: vehicles,
    });
  } catch (error) {
    next(error);
  }
}

export async function getVehicleBySlugController(
  request: Request,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const locale = resolveLocale(request.query.locale);
    const vehicle = await getVehicleBySlug(String(request.params.slug || ""), locale);

    if (!vehicle) {
      response.status(404).json({
        success: false,
        message: "Vehicle not found",
      });
      return;
    }

    response.status(200).json({
      success: true,
      data: vehicle,
    });
  } catch (error) {
    next(error);
  }
}
