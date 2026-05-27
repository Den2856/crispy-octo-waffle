import { Types } from "mongoose";
import { AppError } from "../../middleware/error.middleware.js";
import { BookingModel, type BookingDocument } from "../../models/booking.model.js";
import {
  calculateDiscountedRate,
  getLoyaltyDiscountRate,
  getLoyaltyTier,
} from "../../utils/loyalty.js";
import type { PublicUser } from "../auth.service.js";
import { getVehicleBySlug } from "../vehicle.service.js";
import { assertBookingId, getRentalDays, getRentalQuoteOrThrow } from "./booking.helpers.js";
import type { ResolvedBookingRecord, UserBookingStats } from "./booking.types.js";

export function canAccessBooking(booking: BookingDocument, user: PublicUser): boolean {
  if (user.role === "admin") {
    return true;
  }

  if (booking.userId && booking.userId.toString() === user.id) {
    return true;
  }

  return Boolean(booking.email && booking.email === user.email);
}

export async function resolveBookingRecord(booking: BookingDocument): Promise<ResolvedBookingRecord> {
  const rentalDays =
    booking.rentalDays > 0 ? booking.rentalDays : getRentalDays(booking.pickupDate, booking.dropoffDate);
  const createdAt = booking.get("createdAt") as Date;
  const updatedAt = booking.get("updatedAt") as Date;
  const baseDailyRateUsd = booking.baseDailyRateUsd > 0 ? booking.baseDailyRateUsd : booking.dailyRateUsd;
  const loyaltyTierApplied = booking.loyaltyTierApplied || "none";
  const discountRateApplied =
    booking.discountRateApplied > 0
      ? booking.discountRateApplied
      : getLoyaltyDiscountRate(loyaltyTierApplied);

  if (booking.totalAmountUsd > 0 && booking.dailyRateUsd > 0) {
    return {
      id: booking.id,
      vehicleSlug: booking.vehicleSlug,
      vehicleName: booking.vehicleName,
      pickupDate: booking.pickupDate,
      dropoffDate: booking.dropoffDate,
      rentalDays,
      baseDailyRateUsd,
      dailyRateUsd: booking.dailyRateUsd,
      discountRateApplied,
      loyaltyTierApplied,
      deliveryFeeUsd: booking.deliveryFeeUsd || 0,
      addonsTotalUsd: booking.addonsTotalUsd || 0,
      addonSelections: booking.addonSelections || [],
      promoCode: booking.promoCode || "",
      promoTitle: booking.promoTitle || "",
      promoDiscountUsd: booking.promoDiscountUsd || 0,
      totalAmountUsd: booking.totalAmountUsd,
      status: booking.status,
      locale: booking.locale,
      createdAt,
      updatedAt,
    };
  }

  const vehicle = await getVehicleBySlug(booking.vehicleSlug, booking.locale);
  const fallbackBaseDailyRateUsd =
    baseDailyRateUsd > 0
      ? baseDailyRateUsd
      : vehicle
        ? getRentalQuoteOrThrow(vehicle.rates, rentalDays).dailyRateUsd
        : 0;
  const dailyRateUsd =
    booking.dailyRateUsd > 0
      ? booking.dailyRateUsd
      : calculateDiscountedRate(fallbackBaseDailyRateUsd, loyaltyTierApplied);

  return {
    id: booking.id,
    vehicleSlug: booking.vehicleSlug,
    vehicleName: booking.vehicleName,
    pickupDate: booking.pickupDate,
    dropoffDate: booking.dropoffDate,
    rentalDays,
    baseDailyRateUsd: fallbackBaseDailyRateUsd,
    dailyRateUsd,
    discountRateApplied,
    loyaltyTierApplied,
    deliveryFeeUsd: booking.deliveryFeeUsd || 0,
    addonsTotalUsd: booking.addonsTotalUsd || 0,
    addonSelections: booking.addonSelections || [],
    promoCode: booking.promoCode || "",
    promoTitle: booking.promoTitle || "",
    promoDiscountUsd: booking.promoDiscountUsd || 0,
    totalAmountUsd: Math.max(
      0,
      dailyRateUsd * rentalDays +
        (booking.deliveryFeeUsd || 0) +
        (booking.addonsTotalUsd || 0) -
        (booking.promoDiscountUsd || 0)
    ),
    status: booking.status,
    locale: booking.locale,
    createdAt,
    updatedAt,
  };
}

export async function getUserBookingStats(userId: Types.ObjectId): Promise<UserBookingStats> {
  const bookings = await BookingModel.find({
    userId,
    status: { $ne: "cancelled" },
  })
    .sort({
      createdAt: -1,
    })
    .exec();

  const resolvedBookings = await Promise.all(bookings.map((booking) => resolveBookingRecord(booking)));
  const totalSpentUsd = resolvedBookings.reduce((total, booking) => total + booking.totalAmountUsd, 0);
  const orderCount = resolvedBookings.length;

  return {
    orderCount,
    totalSpentUsd,
    loyaltyTier: getLoyaltyTier(orderCount, totalSpentUsd),
    bookings: resolvedBookings,
  };
}

export async function getBookingOrThrow(bookingId: string): Promise<BookingDocument> {
  assertBookingId(bookingId);

  const booking = await BookingModel.findById(bookingId).exec();

  if (!booking) {
    throw new AppError("Booking not found", 404);
  }

  return booking;
}
