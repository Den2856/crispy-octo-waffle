import type { NextFunction, Request, Response } from "express";
import {
  getPlatformServiceBySlug,
  getPlatformServices,
  isPlatformServiceCategory,
} from "../services/platform-services.service.js";
import { resolveLocale } from "../types/locale.js";

function parseFeaturedOnly(value: unknown): boolean {
  return value === "true" || value === "1";
}

export async function getPlatformServicesController(
  request: Request,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const locale = resolveLocale(request.query.locale);
    const category = String(request.query.category || "");
    const services = await getPlatformServices(locale, {
      category: isPlatformServiceCategory(category) ? category : undefined,
      featuredOnly: parseFeaturedOnly(request.query.featured),
    });

    response.status(200).json({
      success: true,
      data: services,
    });
  } catch (error) {
    next(error);
  }
}

export async function getPlatformServiceBySlugController(
  request: Request,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const locale = resolveLocale(request.query.locale);
    const service = await getPlatformServiceBySlug(String(request.params.slug || ""), locale);

    if (!service) {
      response.status(404).json({
        success: false,
        message: "Service not found",
      });
      return;
    }

    response.status(200).json({
      success: true,
      data: service,
    });
  } catch (error) {
    next(error);
  }
}
