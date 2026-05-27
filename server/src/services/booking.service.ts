import { Types } from "mongoose";
import { AppError } from "../middleware/error.middleware.js";
import { BookingModel, type BookingDocument } from "../models/booking.model.js";
import { UserModel } from "../models/user.model.js";
import type { Locale } from "../types/locale.js";
import { calculateBookingSavings, calculateDiscountedRate, getLoyaltyConfig, getLoyaltyDiscountRate, getLoyaltyLabel, getMaskedLoyaltyCardNumber, getNextLoyaltyTier, type LoyaltyTier, } from "../utils/loyalty.js";
import type { PublicUser } from "./auth.service.js";
import {
  assertVehicleAvailability,
  isScheduleEditableStatus,
} from "./booking/booking-availability.js";
import {
  addMonths,
  assertAdminUser,
  assertAuthenticatedUser,
  getBookingReference,
  getRentalDays,
  getRentalQuoteOrThrow,
  getStatusNote,
  isValidBookingStatus,
  normalizeString,
  parseDate,
  startOfDay,
} from "./booking/booking.helpers.js";
import {
  getBookingAddons,
  getBookingLocation,
  getLocationName,
} from "./booking/booking-lookups.js";
import {
  canAccessBooking,
  getBookingOrThrow,
  getUserBookingStats,
  resolveBookingRecord,
} from "./booking/booking-records.js";
import {
  getVehicleConflictCount,
  getVehicleCurrentBooking,
  getVehicleNextAvailableAt,
  getVehicleNextBooking,
  getVehicleUtilizationRate,
  toFleetScheduleItem,
} from "./booking/booking-fleet.js";
import type {
  AdminBookingListItem,
  BookingCalendarData,
  BookingDetail,
  BookingResult,
  CreateBookingInput,
  FleetVehicleStatusData,
  FleetVehicleStatusItem,
  LoyaltyBillingData,
  UpdateBookingScheduleInput,
  UserBookingDashboard,
} from "./booking/booking.types.js";
import { sendBookingNotificationEmail } from "./mailer.service.js";
import { recordPromoRedemption, validatePromoCode } from "./offers.service.js";
import { getVehicleBySlug, getVehicles } from "./vehicle.service.js";

export type { AdminBookingListItem, BookingCalendarData, BookingCalendarItem, BookingDetail, BookingResult, CreateBookingInput, FleetVehicleScheduleItem, FleetVehicleStatusData, FleetVehicleStatusItem, LoyaltyBillingData, LoyaltyBillingSavingsItem, LoyaltyProgramTierItem, UpdateBookingScheduleInput, UserBookingDashboard, } from "./booking/booking.types.js";

export async function createBooking( input: CreateBookingInput,  user: PublicUser | null ): Promise<BookingResult> {

  const fullName = normalizeString(user?.fullName || input.fullName);
  const vehicleSlug = normalizeString(input.vehicleSlug).toLowerCase();

  if (!fullName) {
    throw new AppError(
      user ? "Your account is missing a full name" : "Full name is required",
      400
    );
  }

  if (!vehicleSlug) {
    throw new AppError("Vehicle is required", 400);
  }

  const pickupDate = parseDate(input.pickupDate);
  const dropoffDate = parseDate(input.dropoffDate);

  if (dropoffDate <= pickupDate) {
    throw new AppError("Drop-off date must be after pick-up date", 400);
  }

  const vehicle = await getVehicleBySlug(vehicleSlug, input.locale);

  if (!vehicle) {
    throw new AppError("Vehicle not found", 404);
  }

  const rentalDays = getRentalDays(pickupDate, dropoffDate);
  const userId = user?.id && Types.ObjectId.isValid(user.id) ? new Types.ObjectId(user.id) : null;
  const userStats = userId ? await getUserBookingStats(userId) : null;
  const loyaltyTierApplied = userStats?.loyaltyTier || "none";
  const rentalQuote = getRentalQuoteOrThrow(vehicle.rates, rentalDays);
  const baseDailyRateUsd = rentalQuote.dailyRateUsd;
  const discountRateApplied = getLoyaltyDiscountRate(loyaltyTierApplied);
  const dailyRateUsd = calculateDiscountedRate(baseDailyRateUsd, loyaltyTierApplied);

  const [pickupLocation, dropoffLocation, addonSelections] = await Promise.all([
    getBookingLocation(input.pickupLocationSlug, input.locale),
    getBookingLocation(input.dropoffLocationSlug, input.locale),
    getBookingAddons(input.addonSelections, rentalDays, input.locale),
  ]);

  const deliveryFeeUsd = (pickupLocation?.deliveryFeeUsd || 0) + (dropoffLocation && dropoffLocation.slug !== pickupLocation?.slug ? dropoffLocation.deliveryFeeUsd : 0);
  const addonsTotalUsd = addonSelections.reduce((total, addon) => total + addon.lineTotalUsd, 0);
  const subtotalBeforePromoUsd = dailyRateUsd * rentalDays + deliveryFeeUsd + addonsTotalUsd;
  const promoCode = normalizeString(input.promoCode || "").toUpperCase();

  const promoValidation = promoCode
    ? await validatePromoCode(
        {
          promoCode,
          vehicleSlug,
          serviceSlug: input.serviceSlug,
          rentalDays,
          subtotalUsd: subtotalBeforePromoUsd,
          locale: input.locale,
        },
        user
      )
    : null;

  if (promoValidation && !promoValidation.valid) {
    throw new AppError(promoValidation.message, 400);
  }

  const promoDiscountUsd = promoValidation?.discountUsd || 0;
  const totalAmountUsd = Math.max(0, subtotalBeforePromoUsd - promoDiscountUsd);

  await assertVehicleAvailability(vehicleSlug, pickupDate, dropoffDate);

  const booking = await BookingModel.create({
    userId,
    fullName,
    email: user?.email || "",
    vehicleSlug,
    vehicleName: vehicle.name,
    pickupLocationSlug: pickupLocation?.slug || "",
    pickupLocationName: getLocationName(pickupLocation, input.locale),
    dropoffLocationSlug: dropoffLocation?.slug || "",
    dropoffLocationName: getLocationName(dropoffLocation, input.locale),
    pickupDate,
    dropoffDate,
    rentalDays,
    baseDailyRateUsd,
    dailyRateUsd,
    discountRateApplied,
    loyaltyTierApplied,
    deliveryFeeUsd,
    addonsTotalUsd,
    addonSelections,
    promoId: promoValidation?.offer?.id && Types.ObjectId.isValid(promoValidation.offer.id) ? new Types.ObjectId(promoValidation.offer.id) : null,
    promoCode: promoValidation?.offer?.promoCode || "",
    promoTitle: promoValidation?.offer?.title || "",
    promoDiscountUsd,
    totalAmountUsd,
    locale: input.locale,
  });

  if (promoValidation?.offer && promoDiscountUsd > 0) {
    await recordPromoRedemption({
      promoCode: promoValidation.offer.promoCode,
      user,
      bookingId: booking.id,
      discountUsd: promoDiscountUsd,
    });
  }

  setImmediate(() => {
    void sendBookingNotificationEmail({
      locale: input.locale,
      fullName,
      email: user?.email || "",
      vehicleName: vehicle.name,
      pickupDate,
      dropoffDate,
    }).catch((error: unknown) => {
      console.error("Booking notification email failed", error);
    });
  });

  return {
    bookingId: booking.id,
    message:
      input.locale === "ru"
        ? "Заявка отправлена. Мы свяжемся с вами для подтверждения бронирования."
        : "Your booking request has been sent. We will contact you to confirm it.",
  };
}

export async function getUserBookingDashboard(user: PublicUser): Promise<UserBookingDashboard> {
  assertAuthenticatedUser(user);

  if (!Types.ObjectId.isValid(user.id)) {
    throw new AppError("User id is invalid", 400);
  }

  const stats = await getUserBookingStats(new Types.ObjectId(user.id));

  return {
    orderCount: stats.orderCount,
    totalSpentUsd: stats.totalSpentUsd,
    loyaltyTier: stats.loyaltyTier,
    bookings: stats.bookings.slice(0, 5).map((booking) => ({
      id: booking.id,
      vehicleName: booking.vehicleName,
      pickupDate: booking.pickupDate.toISOString(),
      dropoffDate: booking.dropoffDate.toISOString(),
      rentalDays: booking.rentalDays,
      totalAmountUsd: booking.totalAmountUsd,
      status: booking.status,
      createdAt: booking.createdAt.toISOString(),
    })),
  };
}

export async function getBookingCalendar(
  user: PublicUser | null
): Promise<BookingCalendarData> {
  assertAuthenticatedUser(user);

  const bookingQuery =
    user.role === "admin"
      ? {}
      : {
          $or: [
            ...(Types.ObjectId.isValid(user.id)
              ? [{ userId: new Types.ObjectId(user.id) }]
              : []),
            ...(user.email ? [{ email: user.email }] : []),
          ],
        };

  const bookings = await BookingModel.find(bookingQuery)
    .sort({
      pickupDate: 1,
      createdAt: -1,
    })
    .limit(user.role === "admin" ? 240 : 120)
    .exec();

  const resolvedBookings = await Promise.all(
    bookings.map(async (booking) => ({
      source: booking,
      resolved: await resolveBookingRecord(booking),
    }))
  );

  return {
    scope: user.role === "admin" ? "admin" : "user",
    bookings: resolvedBookings.map(({ source, resolved }) => ({
      id: resolved.id,
      referenceCode: getBookingReference(resolved.id),
      vehicleSlug: resolved.vehicleSlug,
      fullName: source.fullName,
      email: source.email,
      vehicleName: resolved.vehicleName,
      pickupDate: resolved.pickupDate.toISOString(),
      dropoffDate: resolved.dropoffDate.toISOString(),
      rentalDays: resolved.rentalDays,
      totalAmountUsd: resolved.totalAmountUsd,
      status: resolved.status,
      createdAt: resolved.createdAt.toISOString(),
    })),
  };
}

export async function getBookingDetail(
  bookingId: string,
  user: PublicUser | null
): Promise<BookingDetail> {
  assertAuthenticatedUser(user);

  const booking = await getBookingOrThrow(bookingId);

  if (!canAccessBooking(booking, user)) {
    throw new AppError("Forbidden", 403);
  }

  const resolvedBooking = await resolveBookingRecord(booking);
  const vehicle = await getVehicleBySlug(booking.vehicleSlug, booking.locale);
  const bookingOwner =
    booking.userId && Types.ObjectId.isValid(booking.userId.toString())
      ? await UserModel.findById(booking.userId).exec()
      : null;

  const ownerStats =
    booking.userId && Types.ObjectId.isValid(booking.userId.toString())
      ? await getUserBookingStats(new Types.ObjectId(booking.userId.toString()))
      : null;

  return {
    id: booking.id,
    referenceCode: getBookingReference(booking.id),
    status: booking.status,
    statusNote: getStatusNote(booking.status, booking.locale),
    createdAt: resolvedBooking.createdAt.toISOString(),
    updatedAt: resolvedBooking.updatedAt.toISOString(),
    vehicleName: booking.vehicleName,
    vehicleSlug: booking.vehicleSlug,
    vehicleImage: vehicle?.image || "",
    vehicleImageAlt: vehicle?.imageAlt || booking.vehicleName,
    vehicleBrand: vehicle?.brand || "",
    vehicleCategory: vehicle?.carType || "",
    transmission: vehicle?.transmission || "",
    pickupLocationSlug: booking.pickupLocationSlug || "",
    pickupLocationName: booking.pickupLocationName || "",
    dropoffLocationSlug: booking.dropoffLocationSlug || "",
    dropoffLocationName: booking.dropoffLocationName || "",
    pickupDate: booking.pickupDate.toISOString(),
    dropoffDate: booking.dropoffDate.toISOString(),
    rentalDays: resolvedBooking.rentalDays,
    baseDailyRateUsd: resolvedBooking.baseDailyRateUsd,
    dailyRateUsd: resolvedBooking.dailyRateUsd,
    discountRateApplied: resolvedBooking.discountRateApplied,
    loyaltyTierApplied: resolvedBooking.loyaltyTierApplied,
    savingsAmountUsd: calculateBookingSavings(
      resolvedBooking.baseDailyRateUsd,
      resolvedBooking.dailyRateUsd,
      resolvedBooking.rentalDays
    ),
    deliveryFeeUsd: resolvedBooking.deliveryFeeUsd,
    addonsTotalUsd: resolvedBooking.addonsTotalUsd,
    addonSelections: resolvedBooking.addonSelections,
    promoCode: resolvedBooking.promoCode,
    promoTitle: resolvedBooking.promoTitle,
    promoDiscountUsd: resolvedBooking.promoDiscountUsd,
    totalAmountUsd: resolvedBooking.totalAmountUsd,
    fullName: booking.fullName,
    email: bookingOwner?.email || booking.email || "",
    phone: bookingOwner?.phone || "",
    loyaltyTier: ownerStats?.loyaltyTier || "none",
    orderCount: ownerStats?.orderCount || (booking.status === "cancelled" ? 0 : 1),
    locale: booking.locale,
  };
}

export async function getLoyaltyBilling(user: PublicUser | null): Promise<LoyaltyBillingData> {
  assertAuthenticatedUser(user);

  if (!Types.ObjectId.isValid(user.id)) {
    throw new AppError("User id is invalid", 400);
  }

  const userId = new Types.ObjectId(user.id);
  const stats = await getUserBookingStats(userId);

  const sortedBookings = [...stats.bookings].sort(
    (left, right) => right.createdAt.getTime() - left.createdAt.getTime()
  );
  const firstBooking = [...stats.bookings].sort(
    (left, right) => left.createdAt.getTime() - right.createdAt.getTime()
  )[0];
  const totalSavedUsd = sortedBookings.reduce(
    (total, booking) =>
      total +
      calculateBookingSavings(
        booking.baseDailyRateUsd,
        booking.dailyRateUsd,
        booking.rentalDays
      ),
    0
  );
  const currentConfig = getLoyaltyConfig(stats.loyaltyTier);
  const nextTier = getNextLoyaltyTier(stats.loyaltyTier);
  const nextConfig = nextTier ? getLoyaltyConfig(nextTier) : null;
  const progressStart = currentConfig.minSpentUsd;
  const progressEnd = nextConfig?.minSpentUsd || stats.totalSpentUsd || 1;
  const progressSpan = Math.max(1, progressEnd - progressStart);
  const progressValue = Math.max(0, stats.totalSpentUsd - progressStart);
  const progressPercent = nextConfig
    ? Math.min(100, Math.round((progressValue / progressSpan) * 100))
    : 100;

  return {
    memberName: user.fullName || "Luxerra Member",
    memberEmail: user.email || "",
    loyaltyTier: stats.loyaltyTier,
    loyaltyLabel: getLoyaltyLabel(stats.loyaltyTier),
    discountRate: getLoyaltyDiscountRate(stats.loyaltyTier),
    orderCount: stats.orderCount,
    totalSpentUsd: stats.totalSpentUsd,
    totalSavedUsd,
    memberSince: firstBooking ? firstBooking.createdAt.toISOString() : null,
    renewalDate: firstBooking ? addMonths(firstBooking.createdAt, 12).toISOString() : null,
    cardNumber: getMaskedLoyaltyCardNumber(user.id),
    cardStatus: stats.loyaltyTier === "none" ? "inactive" : "active",
    nextTier: {
      tier: nextTier,
      label: nextTier ? getLoyaltyLabel(nextTier) : null,
      remainingSpentUsd: nextConfig
        ? Math.max(0, nextConfig.minSpentUsd - stats.totalSpentUsd)
        : 0,
      progressPercent,
    },
    recentSavings: sortedBookings.slice(0, 4).map((booking) => ({
      id: booking.id,
      referenceCode: getBookingReference(booking.id),
      vehicleName: booking.vehicleName,
      createdAt: booking.createdAt.toISOString(),
      pickupDate: booking.pickupDate.toISOString(),
      dropoffDate: booking.dropoffDate.toISOString(),
      status: booking.status,
      baseDailyRateUsd: booking.baseDailyRateUsd,
      discountedDailyRateUsd: booking.dailyRateUsd,
      totalAmountUsd: booking.totalAmountUsd,
      savedUsd: calculateBookingSavings(
        booking.baseDailyRateUsd,
        booking.dailyRateUsd,
        booking.rentalDays
      ),
    })),
    programTiers: (["silver", "gold", "platinum", "black"] as LoyaltyTier[]).map((tier) => {
      const config = getLoyaltyConfig(tier);

      return {
        tier,
        label: config.label,
        minSpentUsd: config.minSpentUsd,
        discountRate: config.discountRate,
        isCurrent: stats.loyaltyTier === tier,
        unlocked:
          stats.orderCount >= config.minOrders &&
          stats.totalSpentUsd >= config.minSpentUsd,
      };
    }),
  };
}

export async function getAdminBookings(user: PublicUser | null): Promise<AdminBookingListItem[]> {
  assertAdminUser(user);

  const bookings = await BookingModel.find({})
    .sort({
      createdAt: -1,
    })
    .limit(40)
    .exec();

  const resolvedBookings = await Promise.all(
    bookings.map(async (booking) => ({
      source: booking,
      resolved: await resolveBookingRecord(booking),
    }))
  );

  return resolvedBookings.map(({ source, resolved }) => ({
    id: resolved.id,
    referenceCode: getBookingReference(resolved.id),
    fullName: source.fullName,
    email: source.email,
    vehicleName: resolved.vehicleName,
    pickupDate: resolved.pickupDate.toISOString(),
    dropoffDate: resolved.dropoffDate.toISOString(),
    totalAmountUsd: resolved.totalAmountUsd,
    status: resolved.status,
    createdAt: resolved.createdAt.toISOString(),
    promoCode: resolved.promoCode,
    promoDiscountUsd: resolved.promoDiscountUsd,
  }));
}

export async function updateBookingSchedule(
  bookingId: string,
  input: UpdateBookingScheduleInput,
  user: PublicUser | null
): Promise<BookingDetail> {
  assertAdminUser(user);

  const booking = await getBookingOrThrow(bookingId);

  if (!isScheduleEditableStatus(booking.status)) {
    throw new AppError("Only pending, confirmed, or prepared bookings can be rescheduled.", 400);
  }

  const pickupDate = parseDate(input.pickupDate);
  const dropoffDate = parseDate(input.dropoffDate);

  if (dropoffDate <= pickupDate) {
    throw new AppError("Drop-off date must be after pick-up date", 400);
  }

  await assertVehicleAvailability(booking.vehicleSlug, pickupDate, dropoffDate, booking.id);

  const rentalDays = getRentalDays(pickupDate, dropoffDate);
  const vehicle = await getVehicleBySlug(booking.vehicleSlug, booking.locale);

  if (!vehicle) {
    throw new AppError("Vehicle not found", 404);
  }

  const rentalQuote = getRentalQuoteOrThrow(vehicle.rates, rentalDays);
  const loyaltyTierApplied = booking.loyaltyTierApplied || "none";
  const baseDailyRateUsd = rentalQuote.dailyRateUsd;
  const discountRateApplied = getLoyaltyDiscountRate(loyaltyTierApplied);
  const dailyRateUsd = calculateDiscountedRate(baseDailyRateUsd, loyaltyTierApplied);
  const addonSelections =
    booking.addonSelections && booking.addonSelections.length
      ? await getBookingAddons(
          booking.addonSelections.map((addon) => ({
            addonCode: addon.addonCode,
            quantity: addon.unit === "day" ? rentalDays : addon.quantity,
          })),
          rentalDays,
          booking.locale,
          { normalizeQuantity: true }
        )
      : [];
  const addonsTotalUsd = addonSelections.reduce((total, addon) => total + addon.lineTotalUsd, 0);
  const deliveryFeeUsd = booking.deliveryFeeUsd || 0;

  booking.pickupDate = pickupDate;
  booking.dropoffDate = dropoffDate;
  booking.rentalDays = rentalDays;
  booking.baseDailyRateUsd = baseDailyRateUsd;
  booking.discountRateApplied = discountRateApplied;
  booking.dailyRateUsd = dailyRateUsd;
  booking.addonSelections = addonSelections;
  booking.addonsTotalUsd = addonsTotalUsd;
  booking.promoDiscountUsd = Math.min(
    booking.promoDiscountUsd || 0,
    dailyRateUsd * rentalDays + deliveryFeeUsd + addonsTotalUsd
  );
  booking.totalAmountUsd = Math.max(
    0,
    dailyRateUsd * rentalDays + deliveryFeeUsd + addonsTotalUsd - booking.promoDiscountUsd
  );

  await booking.save();

  return getBookingDetail(booking.id, user);
}

export async function updateBookingStatus(
  bookingId: string,
  status: string,
  user: PublicUser | null
): Promise<BookingDetail> {
  assertAdminUser(user);

  if (!isValidBookingStatus(status)) {
    throw new AppError("Booking status is invalid", 400);
  }

  const booking = await getBookingOrThrow(bookingId);

  booking.status = status;
  await booking.save();

  return getBookingDetail(booking.id, user);
}

export async function getFleetVehicleStatus(
  user: PublicUser | null
): Promise<FleetVehicleStatusData> {
  assertAdminUser(user);

  const locale: Locale = "en";
  const [vehicles, bookings] = await Promise.all([
    getVehicles(locale),
    BookingModel.find({
      status: {
        $ne: "cancelled",
      },
      dropoffDate: {
        $gte: startOfDay(new Date()),
      },
    })
      .sort({
        vehicleSlug: 1,
        pickupDate: 1,
      })
      .exec(),
  ]);

  const today = startOfDay(new Date());
  const bookingsByVehicle = new Map<string, BookingDocument[]>();

  for (const booking of bookings) {
    const list = bookingsByVehicle.get(booking.vehicleSlug) || [];
    list.push(booking);
    bookingsByVehicle.set(booking.vehicleSlug, list);
  }

  const fleetVehicles = await Promise.all(
    vehicles.map(async (vehicle) => {
      const vehicleBookings = bookingsByVehicle.get(vehicle.slug) || [];
      const resolvedBookings = await Promise.all(
        vehicleBookings.map(async (booking) => ({
          source: booking,
          resolved: await resolveBookingRecord(booking),
        }))
      );
      const currentBooking = getVehicleCurrentBooking(vehicleBookings, today);
      const nextBooking = getVehicleNextBooking(vehicleBookings, today);
      const currentResolved =
        currentBooking
          ? resolvedBookings.find(({ source }) => source.id === currentBooking.id) || null
          : null;
      const nextResolved =
        nextBooking
          ? resolvedBookings.find(({ source }) => source.id === nextBooking.id) || null
          : null;
      const currentState: FleetVehicleStatusItem["currentState"] = currentBooking
        ? currentBooking.status === "active"
          ? "active"
          : "reserved"
        : nextBooking
          ? "reserved"
          : "available";

      return {
        vehicleSlug: vehicle.slug,
        vehicleName: vehicle.name,
        brand: vehicle.brand,
        carType: vehicle.carType,
        transmission: vehicle.transmission,
        image: vehicle.image,
        imageAlt: vehicle.imageAlt,
        dailyPriceUsd: vehicle.dailyPriceUsd,
        currentState,
        conflictCount: getVehicleConflictCount(vehicleBookings),
        currentBooking:
          currentBooking && currentResolved
            ? toFleetScheduleItem(currentBooking, currentResolved.resolved)
            : null,
        nextBooking:
          nextBooking && nextResolved
            ? toFleetScheduleItem(nextBooking, nextResolved.resolved)
            : null,
        nextAvailableAt: getVehicleNextAvailableAt(vehicleBookings, today),
        utilizationRate: getVehicleUtilizationRate(vehicleBookings, today),
        schedule: resolvedBookings.map(({ source, resolved }) => toFleetScheduleItem(source, resolved)),
      } satisfies FleetVehicleStatusItem;
    })
  );

  return {
    generatedAt: new Date().toISOString(),
    vehicles: fleetVehicles,
  };
}
