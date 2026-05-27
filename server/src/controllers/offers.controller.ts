import type { NextFunction, Request, Response } from "express";
import { getAuthenticatedUser } from "../services/auth.service.js";
import {
  createAdminPromoCode,
  deleteAdminPromoCode,
  getAdminPromoCodes,
  getOfferBySlug,
  getOffers,
  updateAdminPromoCode,
  validatePromoCode,
} from "../services/offers.service.js";
import { resolveLocale } from "../types/locale.js";

function parseActiveOnly(value: unknown): boolean {
  return value !== "false" && value !== "0";
}

export async function getOffersController(
  request: Request,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = await getAuthenticatedUser(request);
    const locale = resolveLocale(request.query.locale);
    const offers = await getOffers(locale, {
      activeOnly: parseActiveOnly(request.query.active),
      vehicleSlug: String(request.query.vehicleSlug || ""),
      serviceSlug: String(request.query.serviceSlug || ""),
    }, user);

    response.status(200).json({
      success: true,
      data: offers,
    });
  } catch (error) {
    next(error);
  }
}

export async function getOfferBySlugController(
  request: Request,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = await getAuthenticatedUser(request);
    const locale = resolveLocale(request.query.locale);
    const offer = await getOfferBySlug(String(request.params.slug || ""), locale, user);

    if (!offer) {
      response.status(404).json({
        success: false,
        message: "Offer not found",
      });
      return;
    }

    response.status(200).json({
      success: true,
      data: offer,
    });
  } catch (error) {
    next(error);
  }
}

export async function validatePromoCodeController(
  request: Request,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = await getAuthenticatedUser(request);
    const result = await validatePromoCode(
      {
        promoCode: String(request.body.promoCode || ""),
        vehicleSlug: String(request.body.vehicleSlug || ""),
        serviceSlug: String(request.body.serviceSlug || ""),
        rentalDays: Number(request.body.rentalDays) || 1,
        subtotalUsd: Number(request.body.subtotalUsd) || 0,
        locale: resolveLocale(request.body.locale),
      },
      user
    );

    response.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

function readStringArray(value: unknown): string[] {
  return Array.isArray(value)
    ? value.map((item) => String(item || ""))
    : String(value || "")
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
}

function readPromoInput(request: Request) {
  return {
    code: String(request.body.code || request.body.promoCode || ""),
    titleRu: String(request.body.titleRu || ""),
    titleEn: String(request.body.titleEn || ""),
    excerptRu: String(request.body.excerptRu || ""),
    excerptEn: String(request.body.excerptEn || ""),
    descriptionRu: String(request.body.descriptionRu || ""),
    descriptionEn: String(request.body.descriptionEn || ""),
    image: String(request.body.image || ""),
    imageAltRu: String(request.body.imageAltRu || ""),
    imageAltEn: String(request.body.imageAltEn || ""),
    badgeRu: String(request.body.badgeRu || ""),
    badgeEn: String(request.body.badgeEn || ""),
    discountType: String(request.body.discountType || ""),
    discountValue: Number(request.body.discountValue) || 0,
    applyScope: String(request.body.applyScope || ""),
    audience: String(request.body.audience || ""),
    vehicleSlugs: readStringArray(request.body.vehicleSlugs),
    serviceSlugs: readStringArray(request.body.serviceSlugs),
    assignedEmails: readStringArray(request.body.assignedEmails),
    minRentalDays: Number(request.body.minRentalDays) || 1,
    minSubtotalUsd: Number(request.body.minSubtotalUsd) || 0,
    maxTotalUses:
      request.body.maxTotalUses === null || request.body.maxTotalUses === ""
        ? null
        : Number(request.body.maxTotalUses) || null,
    maxUsesPerUser: Number(request.body.maxUsesPerUser) || 1,
    termsRu: String(request.body.termsRu || ""),
    termsEn: String(request.body.termsEn || ""),
    startsAt: String(request.body.startsAt || ""),
    endsAt: request.body.endsAt ? String(request.body.endsAt) : null,
    isPublished: request.body.isPublished !== false,
  };
}

export async function getAdminPromoCodesController(
  request: Request,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = await getAuthenticatedUser(request);
    const promoCodes = await getAdminPromoCodes(user);

    response.status(200).json({
      success: true,
      data: promoCodes,
    });
  } catch (error) {
    next(error);
  }
}

export async function createAdminPromoCodeController(
  request: Request,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = await getAuthenticatedUser(request);
    const promoCode = await createAdminPromoCode(readPromoInput(request), user);

    response.status(201).json({
      success: true,
      data: promoCode,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateAdminPromoCodeController(
  request: Request,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = await getAuthenticatedUser(request);
    const promoCode = await updateAdminPromoCode(
      String(request.params.offerId || ""),
      readPromoInput(request),
      user
    );

    response.status(200).json({
      success: true,
      data: promoCode,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteAdminPromoCodeController(
  request: Request,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = await getAuthenticatedUser(request);
    const result = await deleteAdminPromoCode(String(request.params.offerId || ""), user);

    response.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
}
