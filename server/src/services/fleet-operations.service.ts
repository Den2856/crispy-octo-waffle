import { Types } from "mongoose";
import { AppError } from "../middleware/error.middleware.js";
import {
  AvailabilityBlockModel,
  availabilityBlockReasons,
  availabilityBlockStatuses,
  type AvailabilityBlockDocument,
  type AvailabilityBlockReason,
  type AvailabilityBlockStatus,
} from "../models/availability-block.model.js";
import {
  DamageReportModel,
  damageSeverities,
  damageStatuses,
  type DamageReportDocument,
  type DamageSeverity,
  type DamageStatus,
} from "../models/damage-report.model.js";
import {
  LocationModel,
  locationKinds,
  type LocationDocument,
  type LocationKind,
} from "../models/location.model.js";
import {
  MaintenanceRecordModel,
  maintenanceStatuses,
  maintenanceTypes,
  type MaintenanceDocument,
  type MaintenanceStatus,
  type MaintenanceType,
} from "../models/maintenance-record.model.js";
import {
  RentalAddonModel,
  rentalAddonCategories,
  type RentalAddonCategory,
  type RentalAddonDocument,
} from "../models/rental-addon.model.js";
import { BookingModel, type BookingStatus } from "../models/booking.model.js";
import { VehicleModel } from "../models/vehicle.model.js";
import type { LocalizedString } from "../models/vehicle.model.js";
import type { Locale } from "../types/locale.js";
import type { RentalRateUnit } from "../utils/pricing.js";
import type { PublicUser } from "./auth.service.js";
import { getVehicleBySlug } from "./vehicle.service.js";

const scheduleHoldingStatuses: BookingStatus[] = ["pending", "confirmed", "prepared", "active"];
const blockingStatuses = ["scheduled", "active"] as const;

type LocationInput = {
  slug: string;
  name: LocalizedString;
  address: LocalizedString;
  city: string;
  country: string;
  kind: string;
  deliveryFeeUsd: number;
  leadTimeMinutes: number;
  isActive: boolean;
  sortOrder: number;
};

type RentalAddonInput = {
  code: string;
  name: LocalizedString;
  description: LocalizedString;
  category: string;
  amountUsd: number;
  unit: string;
  minQuantity: number;
  maxQuantity: number;
  isActive: boolean;
  isPublic: boolean;
  sortOrder: number;
};

type AvailabilityBlockInput = {
  vehicleSlug: string;
  reason: string;
  status: string;
  title: string;
  startDate: string;
  endDate: string;
  notes: string;
};

type MaintenanceInput = {
  vehicleSlug: string;
  type: string;
  status: string;
  title: string;
  vendorName: string;
  odometerKm: number;
  scheduledStartDate: string;
  scheduledEndDate: string;
  completedAt?: string;
  estimatedCostUsd: number;
  actualCostUsd: number;
  notes: string;
};

type DamageReportInput = {
  bookingId: string;
  vehicleSlug: string;
  severity: string;
  status: string;
  description: string;
  photoUrls: string[];
  repairEstimateUsd: number;
  chargeToCustomerUsd: number;
  reportedAt: string;
  resolvedAt?: string;
};

type OperationListOptions = {
  includeInactive?: boolean;
};

type AvailabilityCheckInput = {
  vehicleSlug: string;
  pickupDate: string;
  dropoffDate: string;
  locale: Locale;
};

type FleetAvailabilityCheckInput = {
  pickupDate: string;
  dropoffDate: string;
};

type DateRange = {
  startDate: Date;
  endDate: Date;
};

function getLocalizedString(value: LocalizedString, locale: Locale): string {
  return value[locale] || value.en || value.ru;
}

function normalizeString(value: string): string {
  return value.trim();
}

function normalizeSlug(value: string): string {
  return normalizeString(value).toLowerCase();
}

function normalizeOptionalObjectId(value: string): Types.ObjectId | null {
  const normalized = normalizeString(value);
  return normalized && Types.ObjectId.isValid(normalized) ? new Types.ObjectId(normalized) : null;
}

function getUserObjectId(user: PublicUser): Types.ObjectId | null {
  return Types.ObjectId.isValid(user.id) ? new Types.ObjectId(user.id) : null;
}

function parseDate(value: string, fieldName: string): Date {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw new AppError(`${fieldName} is invalid`, 400);
  }

  return date;
}

function parseOptionalDate(value: string | undefined, fieldName: string): Date | null {
  if (!value) {
    return null;
  }

  return parseDate(value, fieldName);
}

function parseDateRange(startValue: string, endValue: string): DateRange {
  const startDate = parseDate(startValue, "Start date");
  const endDate = parseDate(endValue, "End date");

  if (endDate <= startDate) {
    throw new AppError("End date must be after start date", 400);
  }

  return {
    startDate,
    endDate,
  };
}

function assertAdminUser(user: PublicUser | null): asserts user is PublicUser {
  if (!user) {
    throw new AppError("Unauthorized", 401);
  }

  if (user.role !== "admin") {
    throw new AppError("Forbidden", 403);
  }
}

function assertObjectId(id: string, label: string): void {
  if (!Types.ObjectId.isValid(id)) {
    throw new AppError(`${label} is invalid`, 400);
  }
}

function assertLocalizedString(value: LocalizedString, label: string): void {
  if (!normalizeString(value?.ru || "") || !normalizeString(value?.en || "")) {
    throw new AppError(`${label} requires ru and en values`, 400);
  }
}

function isLocationKind(value: string): value is LocationKind {
  return locationKinds.includes(value as LocationKind);
}

function isAddonCategory(value: string): value is RentalAddonCategory {
  return rentalAddonCategories.includes(value as RentalAddonCategory);
}

function isRentalRateUnit(value: string): value is RentalRateUnit {
  return value === "hour" || value === "day" || value === "fixed";
}

function isAvailabilityBlockReason(value: string): value is AvailabilityBlockReason {
  return availabilityBlockReasons.includes(value as AvailabilityBlockReason);
}

function isAvailabilityBlockStatus(value: string): value is AvailabilityBlockStatus {
  return availabilityBlockStatuses.includes(value as AvailabilityBlockStatus);
}

function isMaintenanceType(value: string): value is MaintenanceType {
  return maintenanceTypes.includes(value as MaintenanceType);
}

function isMaintenanceStatus(value: string): value is MaintenanceStatus {
  return maintenanceStatuses.includes(value as MaintenanceStatus);
}

function isDamageSeverity(value: string): value is DamageSeverity {
  return damageSeverities.includes(value as DamageSeverity);
}

function isDamageStatus(value: string): value is DamageStatus {
  return damageStatuses.includes(value as DamageStatus);
}

async function assertVehicleExists(vehicleSlug: string, locale: Locale = "en"): Promise<void> {
  const vehicle = await getVehicleBySlug(vehicleSlug, locale);

  if (!vehicle) {
    throw new AppError("Vehicle not found", 404);
  }
}

function getOverlapQuery(vehicleSlug: string, startDate: Date, endDate: Date) {
  return {
    vehicleSlug,
    status: {
      $in: blockingStatuses,
    },
    startDate: {
      $lt: endDate,
    },
    endDate: {
      $gt: startDate,
    },
  };
}

function toLocationDto(location: LocationDocument | null, locale: Locale) {
  if (!location) {
    return null;
  }

  return {
    id: location.id,
    slug: location.slug,
    name: getLocalizedString(location.name, locale),
    address: getLocalizedString(location.address, locale),
    city: location.city,
    country: location.country,
    kind: location.kind,
    deliveryFeeUsd: location.deliveryFeeUsd,
    leadTimeMinutes: location.leadTimeMinutes,
    isActive: location.isActive,
    sortOrder: location.sortOrder,
  };
}

function toAddonDto(addon: RentalAddonDocument | null, locale: Locale) {
  if (!addon) {
    return null;
  }

  return {
    id: addon.id,
    code: addon.code,
    name: getLocalizedString(addon.name, locale),
    description: getLocalizedString(addon.description, locale),
    category: addon.category,
    amountUsd: addon.amountUsd,
    unit: addon.unit,
    minQuantity: addon.minQuantity,
    maxQuantity: addon.maxQuantity,
    isActive: addon.isActive,
    isPublic: addon.isPublic,
    sortOrder: addon.sortOrder,
  };
}

function toAvailabilityBlockDto(block: AvailabilityBlockDocument | null) {
  if (!block) {
    return null;
  }

  return {
    id: block.id,
    vehicleSlug: block.vehicleSlug,
    reason: block.reason,
    status: block.status,
    title: block.title,
    startDate: block.startDate.toISOString(),
    endDate: block.endDate.toISOString(),
    notes: block.notes,
    sourceType: block.sourceType,
    sourceId: block.sourceId?.toString() || null,
    createdByUserId: block.createdByUserId?.toString() || null,
  };
}

function toMaintenanceDto(record: MaintenanceDocument | null) {
  if (!record) {
    return null;
  }

  return {
    id: record.id,
    vehicleSlug: record.vehicleSlug,
    type: record.type,
    status: record.status,
    title: record.title,
    vendorName: record.vendorName,
    odometerKm: record.odometerKm,
    scheduledStartDate: record.scheduledStartDate.toISOString(),
    scheduledEndDate: record.scheduledEndDate.toISOString(),
    completedAt: record.completedAt?.toISOString() || null,
    estimatedCostUsd: record.estimatedCostUsd,
    actualCostUsd: record.actualCostUsd,
    notes: record.notes,
    availabilityBlockId: record.availabilityBlockId?.toString() || null,
    createdByUserId: record.createdByUserId?.toString() || null,
  };
}

function toDamageReportDto(report: DamageReportDocument | null) {
  if (!report) {
    return null;
  }

  return {
    id: report.id,
    bookingId: report.bookingId?.toString() || null,
    vehicleSlug: report.vehicleSlug,
    severity: report.severity,
    status: report.status,
    description: report.description,
    photoUrls: report.photoUrls,
    repairEstimateUsd: report.repairEstimateUsd,
    chargeToCustomerUsd: report.chargeToCustomerUsd,
    reportedAt: report.reportedAt.toISOString(),
    resolvedAt: report.resolvedAt?.toISOString() || null,
    createdByUserId: report.createdByUserId?.toString() || null,
  };
}

async function syncMaintenanceAvailabilityBlock(
  recordId: string,
  user: PublicUser
): Promise<void> {
  const maintenance = await MaintenanceRecordModel.findById(recordId).exec();

  if (!maintenance) {
    return;
  }

  const shouldBlock = maintenance.status === "planned" || maintenance.status === "in_progress";
  const existingBlock =
    maintenance.availabilityBlockId && Types.ObjectId.isValid(maintenance.availabilityBlockId.toString())
      ? await AvailabilityBlockModel.findById(maintenance.availabilityBlockId).exec()
      : null;

  if (!shouldBlock) {
    if (existingBlock && existingBlock.status !== "cancelled") {
      existingBlock.status = "resolved";
      await existingBlock.save();
    }

    return;
  }

  const blockStatus = maintenance.status === "in_progress" ? "active" : "scheduled";
  const payload = {
    vehicleSlug: maintenance.vehicleSlug,
    reason: "maintenance" as const,
    status: blockStatus,
    title: maintenance.title,
    startDate: maintenance.scheduledStartDate,
    endDate: maintenance.scheduledEndDate,
    notes: maintenance.notes,
    sourceType: "maintenance" as const,
    sourceId: new Types.ObjectId(maintenance.id),
    createdByUserId: getUserObjectId(user),
  };

  if (existingBlock) {
    existingBlock.set(payload);
    await existingBlock.save();
    return;
  }

  const block = await AvailabilityBlockModel.create(payload);
  maintenance.availabilityBlockId = new Types.ObjectId(block.id);
  await maintenance.save();
}

export async function getLocations(locale: Locale, options: OperationListOptions = {}) {
  const locations = await LocationModel.find({
    ...(options.includeInactive ? {} : { isActive: true }),
  })
    .sort({
      sortOrder: 1,
      createdAt: 1,
    })
    .exec();

  return locations.map((location) => toLocationDto(location, locale));
}

export async function createLocation(input: LocationInput, user: PublicUser | null, locale: Locale) {
  assertAdminUser(user);
  assertLocalizedString(input.name, "Location name");
  assertLocalizedString(input.address, "Location address");

  const slug = normalizeSlug(input.slug);

  if (!slug) {
    throw new AppError("Location slug is required", 400);
  }

  if (!isLocationKind(input.kind)) {
    throw new AppError("Location kind is invalid", 400);
  }

  const location = await LocationModel.create({
    slug,
    name: input.name,
    address: input.address,
    city: normalizeString(input.city),
    country: normalizeString(input.country) || "RU",
    kind: input.kind,
    deliveryFeeUsd: Math.max(0, Number(input.deliveryFeeUsd) || 0),
    leadTimeMinutes: Math.max(0, Number(input.leadTimeMinutes) || 0),
    isActive: input.isActive !== false,
    sortOrder: Number(input.sortOrder) || 0,
  });

  return toLocationDto(location, locale);
}

export async function updateLocation(
  locationId: string,
  input: Partial<LocationInput>,
  user: PublicUser | null,
  locale: Locale
) {
  assertAdminUser(user);
  assertObjectId(locationId, "Location id");

  const location = await LocationModel.findById(locationId).exec();

  if (!location) {
    throw new AppError("Location not found", 404);
  }

  if (input.slug !== undefined) {
    const slug = normalizeSlug(input.slug);

    if (!slug) {
      throw new AppError("Location slug is required", 400);
    }

    location.slug = slug;
  }

  if (input.name !== undefined) {
    assertLocalizedString(input.name, "Location name");
    location.name = input.name;
  }

  if (input.address !== undefined) {
    assertLocalizedString(input.address, "Location address");
    location.address = input.address;
  }

  if (input.city !== undefined) {
    location.city = normalizeString(input.city);
  }

  if (input.country !== undefined) {
    location.country = normalizeString(input.country) || "RU";
  }

  if (input.kind !== undefined) {
    if (!isLocationKind(input.kind)) {
      throw new AppError("Location kind is invalid", 400);
    }

    location.kind = input.kind;
  }

  if (input.deliveryFeeUsd !== undefined) {
    location.deliveryFeeUsd = Math.max(0, Number(input.deliveryFeeUsd) || 0);
  }

  if (input.leadTimeMinutes !== undefined) {
    location.leadTimeMinutes = Math.max(0, Number(input.leadTimeMinutes) || 0);
  }

  if (input.isActive !== undefined) {
    location.isActive = Boolean(input.isActive);
  }

  if (input.sortOrder !== undefined) {
    location.sortOrder = Number(input.sortOrder) || 0;
  }

  await location.save();
  return toLocationDto(location, locale);
}

export async function getRentalAddons(locale: Locale, options: OperationListOptions = {}) {
  const addons = await RentalAddonModel.find({
    ...(options.includeInactive ? {} : { isActive: true, isPublic: true }),
  })
    .sort({
      sortOrder: 1,
      createdAt: 1,
    })
    .exec();

  return addons.map((addon) => toAddonDto(addon, locale));
}

export async function createRentalAddon(input: RentalAddonInput, user: PublicUser | null, locale: Locale) {
  assertAdminUser(user);
  assertLocalizedString(input.name, "Addon name");
  assertLocalizedString(input.description, "Addon description");

  const code = normalizeSlug(input.code);

  if (!code) {
    throw new AppError("Addon code is required", 400);
  }

  if (!isAddonCategory(input.category)) {
    throw new AppError("Addon category is invalid", 400);
  }

  if (!isRentalRateUnit(input.unit)) {
    throw new AppError("Addon unit is invalid", 400);
  }

  const addon = await RentalAddonModel.create({
    code,
    name: input.name,
    description: input.description,
    category: input.category,
    amountUsd: Math.max(0, Number(input.amountUsd) || 0),
    unit: input.unit,
    minQuantity: Math.max(0, Number(input.minQuantity) || 0),
    maxQuantity: Math.max(1, Number(input.maxQuantity) || 1),
    isActive: input.isActive !== false,
    isPublic: input.isPublic !== false,
    sortOrder: Number(input.sortOrder) || 0,
  });

  return toAddonDto(addon, locale);
}

export async function updateRentalAddon(
  addonId: string,
  input: Partial<RentalAddonInput>,
  user: PublicUser | null,
  locale: Locale
) {
  assertAdminUser(user);
  assertObjectId(addonId, "Addon id");

  const addon = await RentalAddonModel.findById(addonId).exec();

  if (!addon) {
    throw new AppError("Addon not found", 404);
  }

  if (input.code !== undefined) {
    const code = normalizeSlug(input.code);

    if (!code) {
      throw new AppError("Addon code is required", 400);
    }

    addon.code = code;
  }

  if (input.name !== undefined) {
    assertLocalizedString(input.name, "Addon name");
    addon.name = input.name;
  }

  if (input.description !== undefined) {
    assertLocalizedString(input.description, "Addon description");
    addon.description = input.description;
  }

  if (input.category !== undefined) {
    if (!isAddonCategory(input.category)) {
      throw new AppError("Addon category is invalid", 400);
    }

    addon.category = input.category;
  }

  if (input.unit !== undefined) {
    if (!isRentalRateUnit(input.unit)) {
      throw new AppError("Addon unit is invalid", 400);
    }

    addon.unit = input.unit;
  }

  if (input.amountUsd !== undefined) {
    addon.amountUsd = Math.max(0, Number(input.amountUsd) || 0);
  }

  if (input.minQuantity !== undefined) {
    addon.minQuantity = Math.max(0, Number(input.minQuantity) || 0);
  }

  if (input.maxQuantity !== undefined) {
    addon.maxQuantity = Math.max(1, Number(input.maxQuantity) || 1);
  }

  if (input.isActive !== undefined) {
    addon.isActive = Boolean(input.isActive);
  }

  if (input.isPublic !== undefined) {
    addon.isPublic = Boolean(input.isPublic);
  }

  if (input.sortOrder !== undefined) {
    addon.sortOrder = Number(input.sortOrder) || 0;
  }

  await addon.save();
  return toAddonDto(addon, locale);
}

export async function getOperationalAvailabilityConflicts(
  vehicleSlug: string,
  startDate: Date,
  endDate: Date
) {
  const normalizedSlug = normalizeSlug(vehicleSlug);

  return AvailabilityBlockModel.find(getOverlapQuery(normalizedSlug, startDate, endDate))
    .sort({
      startDate: 1,
      createdAt: -1,
    })
    .exec();
}

export async function assertVehicleOperationalAvailability(
  vehicleSlug: string,
  startDate: Date,
  endDate: Date
): Promise<void> {
  const conflict = await AvailabilityBlockModel.findOne(getOverlapQuery(normalizeSlug(vehicleSlug), startDate, endDate))
    .sort({
      startDate: 1,
    })
    .exec();

  if (!conflict) {
    return;
  }

  throw new AppError(`Vehicle is blocked for ${conflict.title}.`, 409);
}

export async function checkVehicleAvailability(input: AvailabilityCheckInput) {
  const vehicleSlug = normalizeSlug(input.vehicleSlug);

  if (!vehicleSlug) {
    throw new AppError("Vehicle is required", 400);
  }

  const { startDate, endDate } = parseDateRange(input.pickupDate, input.dropoffDate);
  await assertVehicleExists(vehicleSlug, input.locale);

  const [bookings, blocks] = await Promise.all([
    BookingModel.find({
      vehicleSlug,
      status: {
        $in: scheduleHoldingStatuses,
      },
      pickupDate: {
        $lt: endDate,
      },
      dropoffDate: {
        $gt: startDate,
      },
    })
      .sort({
        pickupDate: 1,
      })
      .exec(),
    getOperationalAvailabilityConflicts(vehicleSlug, startDate, endDate),
  ]);

  return {
    vehicleSlug,
    pickupDate: startDate.toISOString(),
    dropoffDate: endDate.toISOString(),
    available: bookings.length === 0 && blocks.length === 0,
    bookingConflicts: bookings.map((booking) => ({
      id: booking.id,
      vehicleSlug: booking.vehicleSlug,
      status: booking.status,
      pickupDate: booking.pickupDate.toISOString(),
      dropoffDate: booking.dropoffDate.toISOString(),
    })),
    operationalConflicts: blocks.map((block) => toAvailabilityBlockDto(block)),
  };
}

export async function checkFleetVehicleAvailability(input: FleetAvailabilityCheckInput) {
  const { startDate, endDate } = parseDateRange(input.pickupDate, input.dropoffDate);
  const vehicles = await VehicleModel.find({
    isPublished: true,
  })
    .select({
      slug: 1,
    })
    .sort({
      sortOrder: 1,
      createdAt: -1,
    })
    .exec();
  const vehicleSlugs = vehicles.map((vehicle) => vehicle.slug);

  if (!vehicleSlugs.length) {
    return {
      pickupDate: startDate.toISOString(),
      dropoffDate: endDate.toISOString(),
      vehicles: [],
    };
  }

  const [bookings, blocks] = await Promise.all([
    BookingModel.find({
      vehicleSlug: {
        $in: vehicleSlugs,
      },
      status: {
        $in: scheduleHoldingStatuses,
      },
      pickupDate: {
        $lt: endDate,
      },
      dropoffDate: {
        $gt: startDate,
      },
    })
      .sort({
        pickupDate: 1,
      })
      .exec(),
    AvailabilityBlockModel.find({
      vehicleSlug: {
        $in: vehicleSlugs,
      },
      status: {
        $in: blockingStatuses,
      },
      startDate: {
        $lt: endDate,
      },
      endDate: {
        $gt: startDate,
      },
    })
      .sort({
        startDate: 1,
        createdAt: -1,
      })
      .exec(),
  ]);
  const bookingsByVehicleSlug = new Map<string, typeof bookings>();
  const blocksByVehicleSlug = new Map<string, typeof blocks>();

  bookings.forEach((booking) => {
    const list = bookingsByVehicleSlug.get(booking.vehicleSlug) || [];
    list.push(booking);
    bookingsByVehicleSlug.set(booking.vehicleSlug, list);
  });

  blocks.forEach((block) => {
    const list = blocksByVehicleSlug.get(block.vehicleSlug) || [];
    list.push(block);
    blocksByVehicleSlug.set(block.vehicleSlug, list);
  });

  return {
    pickupDate: startDate.toISOString(),
    dropoffDate: endDate.toISOString(),
    vehicles: vehicleSlugs.map((vehicleSlug) => {
      const bookingConflicts = bookingsByVehicleSlug.get(vehicleSlug) || [];
      const operationalConflicts = blocksByVehicleSlug.get(vehicleSlug) || [];

      return {
        vehicleSlug,
        available: bookingConflicts.length === 0 && operationalConflicts.length === 0,
        bookingConflicts: bookingConflicts.map((booking) => ({
          id: booking.id,
          vehicleSlug: booking.vehicleSlug,
          status: booking.status,
          pickupDate: booking.pickupDate.toISOString(),
          dropoffDate: booking.dropoffDate.toISOString(),
        })),
        operationalConflicts: operationalConflicts.map((block) => toAvailabilityBlockDto(block)),
      };
    }),
  };
}

export async function getAvailabilityBlocks(user: PublicUser | null) {
  assertAdminUser(user);

  const blocks = await AvailabilityBlockModel.find({})
    .sort({
      startDate: -1,
      createdAt: -1,
    })
    .limit(120)
    .exec();

  return blocks.map((block) => toAvailabilityBlockDto(block));
}

export async function createAvailabilityBlock(input: AvailabilityBlockInput, user: PublicUser | null) {
  assertAdminUser(user);

  const vehicleSlug = normalizeSlug(input.vehicleSlug);

  if (!vehicleSlug) {
    throw new AppError("Vehicle is required", 400);
  }

  await assertVehicleExists(vehicleSlug);

  const { startDate, endDate } = parseDateRange(input.startDate, input.endDate);
  const reason = input.reason || "manual_hold";
  const status = input.status || "scheduled";

  if (!isAvailabilityBlockReason(reason)) {
    throw new AppError("Availability block reason is invalid", 400);
  }

  if (!isAvailabilityBlockStatus(status)) {
    throw new AppError("Availability block status is invalid", 400);
  }

  const title = normalizeString(input.title);

  if (!title) {
    throw new AppError("Availability block title is required", 400);
  }

  const block = await AvailabilityBlockModel.create({
    vehicleSlug,
    reason,
    status,
    title,
    startDate,
    endDate,
    notes: normalizeString(input.notes || ""),
    sourceType: "manual",
    sourceId: null,
    createdByUserId: getUserObjectId(user),
  });

  return toAvailabilityBlockDto(block);
}

export async function updateAvailabilityBlock(
  blockId: string,
  input: Partial<AvailabilityBlockInput>,
  user: PublicUser | null
) {
  assertAdminUser(user);
  assertObjectId(blockId, "Availability block id");

  const block = await AvailabilityBlockModel.findById(blockId).exec();

  if (!block) {
    throw new AppError("Availability block not found", 404);
  }

  if (input.vehicleSlug !== undefined) {
    const vehicleSlug = normalizeSlug(input.vehicleSlug);
    await assertVehicleExists(vehicleSlug);
    block.vehicleSlug = vehicleSlug;
  }

  if (input.reason !== undefined) {
    if (!isAvailabilityBlockReason(input.reason)) {
      throw new AppError("Availability block reason is invalid", 400);
    }

    block.reason = input.reason;
  }

  if (input.status !== undefined) {
    if (!isAvailabilityBlockStatus(input.status)) {
      throw new AppError("Availability block status is invalid", 400);
    }

    block.status = input.status;
  }

  if (input.title !== undefined) {
    const title = normalizeString(input.title);

    if (!title) {
      throw new AppError("Availability block title is required", 400);
    }

    block.title = title;
  }

  if (input.startDate !== undefined || input.endDate !== undefined) {
    const { startDate, endDate } = parseDateRange(
      input.startDate || block.startDate.toISOString(),
      input.endDate || block.endDate.toISOString()
    );
    block.startDate = startDate;
    block.endDate = endDate;
  }

  if (input.notes !== undefined) {
    block.notes = normalizeString(input.notes);
  }

  await block.save();
  return toAvailabilityBlockDto(block);
}

export async function deleteAvailabilityBlock(blockId: string, user: PublicUser | null) {
  assertAdminUser(user);
  assertObjectId(blockId, "Availability block id");

  const result = await AvailabilityBlockModel.deleteOne({
    _id: new Types.ObjectId(blockId),
    sourceType: "manual",
  }).exec();

  if (result.deletedCount === 0) {
    throw new AppError("Manual availability block not found", 404);
  }

  return {
    deleted: true,
  };
}

export async function getMaintenanceRecords(user: PublicUser | null) {
  assertAdminUser(user);

  const records = await MaintenanceRecordModel.find({})
    .sort({
      scheduledStartDate: -1,
      createdAt: -1,
    })
    .limit(120)
    .exec();

  return records.map((record) => toMaintenanceDto(record));
}

export async function createMaintenanceRecord(input: MaintenanceInput, user: PublicUser | null) {
  assertAdminUser(user);

  const vehicleSlug = normalizeSlug(input.vehicleSlug);
  await assertVehicleExists(vehicleSlug);

  if (!isMaintenanceType(input.type)) {
    throw new AppError("Maintenance type is invalid", 400);
  }

  if (!isMaintenanceStatus(input.status)) {
    throw new AppError("Maintenance status is invalid", 400);
  }

  const { startDate, endDate } = parseDateRange(input.scheduledStartDate, input.scheduledEndDate);
  const title = normalizeString(input.title);

  if (!title) {
    throw new AppError("Maintenance title is required", 400);
  }

  const record = await MaintenanceRecordModel.create({
    vehicleSlug,
    type: input.type,
    status: input.status,
    title,
    vendorName: normalizeString(input.vendorName || ""),
    odometerKm: Math.max(0, Number(input.odometerKm) || 0),
    scheduledStartDate: startDate,
    scheduledEndDate: endDate,
    completedAt: parseOptionalDate(input.completedAt, "Completed date"),
    estimatedCostUsd: Math.max(0, Number(input.estimatedCostUsd) || 0),
    actualCostUsd: Math.max(0, Number(input.actualCostUsd) || 0),
    notes: normalizeString(input.notes || ""),
    availabilityBlockId: null,
    createdByUserId: getUserObjectId(user),
  });

  await syncMaintenanceAvailabilityBlock(record.id, user);

  const syncedRecord = await MaintenanceRecordModel.findById(record.id).exec();
  return toMaintenanceDto(syncedRecord);
}

export async function updateMaintenanceRecord(
  maintenanceId: string,
  input: Partial<MaintenanceInput>,
  user: PublicUser | null
) {
  assertAdminUser(user);
  assertObjectId(maintenanceId, "Maintenance record id");

  const record = await MaintenanceRecordModel.findById(maintenanceId).exec();

  if (!record) {
    throw new AppError("Maintenance record not found", 404);
  }

  if (input.vehicleSlug !== undefined) {
    const vehicleSlug = normalizeSlug(input.vehicleSlug);
    await assertVehicleExists(vehicleSlug);
    record.vehicleSlug = vehicleSlug;
  }

  if (input.type !== undefined) {
    if (!isMaintenanceType(input.type)) {
      throw new AppError("Maintenance type is invalid", 400);
    }

    record.type = input.type;
  }

  if (input.status !== undefined) {
    if (!isMaintenanceStatus(input.status)) {
      throw new AppError("Maintenance status is invalid", 400);
    }

    record.status = input.status;
  }

  if (input.title !== undefined) {
    const title = normalizeString(input.title);

    if (!title) {
      throw new AppError("Maintenance title is required", 400);
    }

    record.title = title;
  }

  if (input.vendorName !== undefined) {
    record.vendorName = normalizeString(input.vendorName);
  }

  if (input.odometerKm !== undefined) {
    record.odometerKm = Math.max(0, Number(input.odometerKm) || 0);
  }

  if (input.scheduledStartDate !== undefined || input.scheduledEndDate !== undefined) {
    const { startDate, endDate } = parseDateRange(
      input.scheduledStartDate || record.scheduledStartDate.toISOString(),
      input.scheduledEndDate || record.scheduledEndDate.toISOString()
    );
    record.scheduledStartDate = startDate;
    record.scheduledEndDate = endDate;
  }

  if (input.completedAt !== undefined) {
    record.completedAt = parseOptionalDate(input.completedAt, "Completed date");
  }

  if (input.estimatedCostUsd !== undefined) {
    record.estimatedCostUsd = Math.max(0, Number(input.estimatedCostUsd) || 0);
  }

  if (input.actualCostUsd !== undefined) {
    record.actualCostUsd = Math.max(0, Number(input.actualCostUsd) || 0);
  }

  if (input.notes !== undefined) {
    record.notes = normalizeString(input.notes);
  }

  await record.save();
  await syncMaintenanceAvailabilityBlock(record.id, user);

  const syncedRecord = await MaintenanceRecordModel.findById(record.id).exec();
  return toMaintenanceDto(syncedRecord);
}

export async function getDamageReports(user: PublicUser | null) {
  assertAdminUser(user);

  const reports = await DamageReportModel.find({})
    .sort({
      reportedAt: -1,
      createdAt: -1,
    })
    .limit(120)
    .exec();

  return reports.map((report) => toDamageReportDto(report));
}

export async function createDamageReport(input: DamageReportInput, user: PublicUser | null) {
  assertAdminUser(user);

  const vehicleSlug = normalizeSlug(input.vehicleSlug);
  await assertVehicleExists(vehicleSlug);

  if (!isDamageSeverity(input.severity)) {
    throw new AppError("Damage severity is invalid", 400);
  }

  if (!isDamageStatus(input.status)) {
    throw new AppError("Damage status is invalid", 400);
  }

  const description = normalizeString(input.description);

  if (!description) {
    throw new AppError("Damage description is required", 400);
  }

  const report = await DamageReportModel.create({
    bookingId: normalizeOptionalObjectId(input.bookingId),
    vehicleSlug,
    severity: input.severity,
    status: input.status,
    description,
    photoUrls: Array.isArray(input.photoUrls) ? input.photoUrls.map((item) => normalizeString(String(item))).filter(Boolean) : [],
    repairEstimateUsd: Math.max(0, Number(input.repairEstimateUsd) || 0),
    chargeToCustomerUsd: Math.max(0, Number(input.chargeToCustomerUsd) || 0),
    reportedAt: input.reportedAt ? parseDate(input.reportedAt, "Reported date") : new Date(),
    resolvedAt: parseOptionalDate(input.resolvedAt, "Resolved date"),
    createdByUserId: getUserObjectId(user),
  });

  return toDamageReportDto(report);
}

export async function updateDamageReport(
  reportId: string,
  input: Partial<DamageReportInput>,
  user: PublicUser | null
) {
  assertAdminUser(user);
  assertObjectId(reportId, "Damage report id");

  const report = await DamageReportModel.findById(reportId).exec();

  if (!report) {
    throw new AppError("Damage report not found", 404);
  }

  if (input.bookingId !== undefined) {
    report.bookingId = normalizeOptionalObjectId(input.bookingId);
  }

  if (input.vehicleSlug !== undefined) {
    const vehicleSlug = normalizeSlug(input.vehicleSlug);
    await assertVehicleExists(vehicleSlug);
    report.vehicleSlug = vehicleSlug;
  }

  if (input.severity !== undefined) {
    if (!isDamageSeverity(input.severity)) {
      throw new AppError("Damage severity is invalid", 400);
    }

    report.severity = input.severity;
  }

  if (input.status !== undefined) {
    if (!isDamageStatus(input.status)) {
      throw new AppError("Damage status is invalid", 400);
    }

    report.status = input.status;
  }

  if (input.description !== undefined) {
    const description = normalizeString(input.description);

    if (!description) {
      throw new AppError("Damage description is required", 400);
    }

    report.description = description;
  }

  if (input.photoUrls !== undefined) {
    report.photoUrls = Array.isArray(input.photoUrls)
      ? input.photoUrls.map((item) => normalizeString(String(item))).filter(Boolean)
      : [];
  }

  if (input.repairEstimateUsd !== undefined) {
    report.repairEstimateUsd = Math.max(0, Number(input.repairEstimateUsd) || 0);
  }

  if (input.chargeToCustomerUsd !== undefined) {
    report.chargeToCustomerUsd = Math.max(0, Number(input.chargeToCustomerUsd) || 0);
  }

  if (input.reportedAt !== undefined) {
    report.reportedAt = parseDate(input.reportedAt, "Reported date");
  }

  if (input.resolvedAt !== undefined) {
    report.resolvedAt = parseOptionalDate(input.resolvedAt, "Resolved date");
  }

  await report.save();
  return toDamageReportDto(report);
}
