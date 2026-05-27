import type { BookingAddonSelection, BookingStatus } from "../../models/booking.model.js";
import type { Locale } from "../../types/locale.js";
import type { LoyaltyTier } from "../../utils/loyalty.js";

export type CreateBookingInput = {
  fullName: string;
  vehicleSlug: string;
  pickupDate: string;
  dropoffDate: string;
  pickupLocationSlug: string;
  dropoffLocationSlug: string;
  addonSelections: Array<{
    addonCode: string;
    quantity: number;
  }>;
  promoCode: string;
  serviceSlug: string;
  locale: Locale;
};

export type BookingAddonOptions = {
  normalizeQuantity?: boolean;
};

export type BookingResult = {
  bookingId: string;
  message: string;
};

export type UserBookingDashboard = {
  orderCount: number;
  totalSpentUsd: number;
  loyaltyTier: LoyaltyTier;
  bookings: Array<{
    id: string;
    vehicleName: string;
    pickupDate: string;
    dropoffDate: string;
    rentalDays: number;
    totalAmountUsd: number;
    status: BookingStatus;
    createdAt: string;
  }>;
};

export type LoyaltyBillingSavingsItem = {
  id: string;
  referenceCode: string;
  vehicleName: string;
  createdAt: string;
  pickupDate: string;
  dropoffDate: string;
  status: BookingStatus;
  baseDailyRateUsd: number;
  discountedDailyRateUsd: number;
  totalAmountUsd: number;
  savedUsd: number;
};

export type LoyaltyProgramTierItem = {
  tier: LoyaltyTier;
  label: string;
  minSpentUsd: number;
  discountRate: number;
  isCurrent: boolean;
  unlocked: boolean;
};

export type LoyaltyBillingData = {
  memberName: string;
  memberEmail: string;
  loyaltyTier: LoyaltyTier;
  loyaltyLabel: string;
  discountRate: number;
  orderCount: number;
  totalSpentUsd: number;
  totalSavedUsd: number;
  memberSince: string | null;
  renewalDate: string | null;
  cardNumber: string;
  cardStatus: "inactive" | "active";
  nextTier: {
    tier: LoyaltyTier | null;
    label: string | null;
    remainingSpentUsd: number;
    progressPercent: number;
  };
  recentSavings: LoyaltyBillingSavingsItem[];
  programTiers: LoyaltyProgramTierItem[];
};

export type BookingCalendarItem = {
  id: string;
  referenceCode: string;
  vehicleSlug: string;
  fullName: string;
  email: string;
  vehicleName: string;
  pickupDate: string;
  dropoffDate: string;
  rentalDays: number;
  totalAmountUsd: number;
  status: BookingStatus;
  createdAt: string;
};

export type BookingCalendarData = {
  scope: "user" | "admin";
  bookings: BookingCalendarItem[];
};

export type FleetVehicleScheduleItem = {
  id: string;
  referenceCode: string;
  fullName: string;
  email: string;
  pickupDate: string;
  dropoffDate: string;
  rentalDays: number;
  totalAmountUsd: number;
  status: BookingStatus;
};

export type FleetVehicleStatusItem = {
  vehicleSlug: string;
  vehicleName: string;
  brand: string;
  carType: string;
  transmission: string;
  image: string;
  imageAlt: string;
  dailyPriceUsd: number;
  currentState: "available" | "reserved" | "active";
  conflictCount: number;
  nextBooking: FleetVehicleScheduleItem | null;
  currentBooking: FleetVehicleScheduleItem | null;
  nextAvailableAt: string | null;
  utilizationRate: number;
  schedule: FleetVehicleScheduleItem[];
};

export type FleetVehicleStatusData = {
  generatedAt: string;
  vehicles: FleetVehicleStatusItem[];
};

export type BookingDetail = {
  id: string;
  referenceCode: string;
  status: BookingStatus;
  statusNote: string;
  createdAt: string;
  updatedAt: string;
  vehicleName: string;
  vehicleSlug: string;
  vehicleImage: string;
  vehicleImageAlt: string;
  vehicleBrand: string;
  vehicleCategory: string;
  transmission: string;
  pickupLocationSlug: string;
  pickupLocationName: string;
  dropoffLocationSlug: string;
  dropoffLocationName: string;
  pickupDate: string;
  dropoffDate: string;
  rentalDays: number;
  baseDailyRateUsd: number;
  dailyRateUsd: number;
  discountRateApplied: number;
  loyaltyTierApplied: LoyaltyTier;
  savingsAmountUsd: number;
  deliveryFeeUsd: number;
  addonsTotalUsd: number;
  addonSelections: BookingAddonSelection[];
  promoCode: string;
  promoTitle: string;
  promoDiscountUsd: number;
  totalAmountUsd: number;
  fullName: string;
  email: string;
  phone: string;
  loyaltyTier: LoyaltyTier;
  orderCount: number;
  locale: Locale;
};

export type AdminBookingListItem = {
  id: string;
  referenceCode: string;
  fullName: string;
  email: string;
  vehicleName: string;
  pickupDate: string;
  dropoffDate: string;
  totalAmountUsd: number;
  status: BookingStatus;
  createdAt: string;
  promoCode: string;
  promoDiscountUsd: number;
};

export type ResolvedBookingRecord = {
  id: string;
  vehicleSlug: string;
  vehicleName: string;
  pickupDate: Date;
  dropoffDate: Date;
  rentalDays: number;
  baseDailyRateUsd: number;
  dailyRateUsd: number;
  discountRateApplied: number;
  loyaltyTierApplied: LoyaltyTier;
  deliveryFeeUsd: number;
  addonsTotalUsd: number;
  addonSelections: BookingAddonSelection[];
  promoCode: string;
  promoTitle: string;
  promoDiscountUsd: number;
  totalAmountUsd: number;
  status: BookingStatus;
  locale: Locale;
  createdAt: Date;
  updatedAt: Date;
};

export type UserBookingStats = {
  orderCount: number;
  totalSpentUsd: number;
  loyaltyTier: LoyaltyTier;
  bookings: ResolvedBookingRecord[];
};

export type UpdateBookingScheduleInput = {
  pickupDate: string;
  dropoffDate: string;
};
