import { AppError } from "../../middleware/error.middleware.js";
import type { BookingAddonSelection } from "../../models/booking.model.js";
import { LocationModel, type LocationDocument } from "../../models/location.model.js";
import { RentalAddonModel, type RentalAddonDocument } from "../../models/rental-addon.model.js";
import type { Locale } from "../../types/locale.js";
import { getLocalizedString, normalizeString } from "./booking.helpers.js";
import type { BookingAddonOptions, CreateBookingInput } from "./booking.types.js";

export function getLocationName(location: LocationDocument | null, locale: Locale): string {
  return location ? getLocalizedString(location.name, locale) : "";
}

function getAddonName(addon: RentalAddonDocument, locale: Locale): string {
  return getLocalizedString(addon.name, locale);
}

export async function getBookingLocation(
  slug: string,
  locale: Locale
): Promise<LocationDocument | null> {
  const normalizedSlug = normalizeString(slug).toLowerCase();

  if (!normalizedSlug) {
    return null;
  }

  const location = await LocationModel.findOne({
    slug: normalizedSlug,
    isActive: true,
  }).exec();

  if (!location) {
    throw new AppError("Location not found", 404);
  }

  return location;
}

export async function getBookingAddons(
  selections: CreateBookingInput["addonSelections"],
  rentalDays: number,
  locale: Locale,
  options: BookingAddonOptions = {}
): Promise<BookingAddonSelection[]> {
  const normalizedSelections = Array.isArray(selections)
    ? selections
        .map((selection) => ({
          addonCode: normalizeString(String(selection.addonCode || "")).toLowerCase(),
          quantity: Number(selection.quantity) || 0,
        }))
        .filter((selection) => selection.addonCode)
    : [];

  if (!normalizedSelections.length) {
    return [];
  }

  const addons = await RentalAddonModel.find({
    code: { $in: normalizedSelections.map((selection) => selection.addonCode) },
    isActive: true,
    isPublic: true,
  }).exec();
  const addonsByCode = new Map(addons.map((addon) => [addon.code, addon]));
  const bookingAddons: BookingAddonSelection[] = [];

  for (const selection of normalizedSelections) {
    const addon = addonsByCode.get(selection.addonCode);

    if (!addon) {
      throw new AppError(`Addon ${selection.addonCode} not found`, 404);
    }

    const minQuantity = Math.max(1, addon.minQuantity);
    const maxQuantity = Math.max(minQuantity, addon.maxQuantity);
    const defaultQuantity = addon.unit === "day" ? Math.min(maxQuantity, Math.max(minQuantity, rentalDays)) : minQuantity;
    const requestedQuantity = selection.quantity > 0 ? selection.quantity : defaultQuantity;
    const quantity = options.normalizeQuantity
      ? Math.min(maxQuantity, Math.max(minQuantity, requestedQuantity))
      : requestedQuantity;

    if (quantity < minQuantity || quantity > maxQuantity) {
      throw new AppError(`Addon ${addon.code} quantity is invalid`, 400);
    }

    bookingAddons.push({
      addonCode: addon.code,
      addonName: getAddonName(addon, locale),
      quantity,
      unit: addon.unit,
      amountUsd: addon.amountUsd,
      lineTotalUsd: addon.amountUsd * quantity,
    });
  }

  return bookingAddons;
}
