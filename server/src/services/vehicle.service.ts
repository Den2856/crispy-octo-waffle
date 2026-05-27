import { BookingModel, type BookingStatus } from "../models/booking.model.js";
import { VehicleModel, type VehicleDocument, type LocalizedString } from "../models/vehicle.model.js";
import type { VehicleRate, VehicleRecord } from "../models/vehicle.model.js";
import type { Locale } from "../types/locale.js";
import { getDisplayDailyRateUsd } from "../utils/pricing.js";
import { getVehicleComparisonSpecsFallback } from "../utils/vehicle-comparison-specs.js";
import { getVehicleEngineTypeFallback } from "../utils/vehicle-engine-types.js";

type VehicleCardDto = {
  _id: string;
  slug: string;
  isFeatured: boolean;
  name: string;
  brand: string;
  carType: string;
  engineType: string;
  drivetrain: string;
  transmission: string;
  image: string;
  imageAlt: string;
  highlights: string[];
  horsepower: number;
  topSpeedKph: number;
  zeroToHundredSeconds: number;
  trunkVolumeLiters: number;
  securityDepositUsd: number;
  priceLabel: string;
  dailyPriceUsd: number;
  gallery: Array<{
    src: string;
    alt: string;
  }>;
  rates: VehicleRateDto[];
  unavailableWindows: VehicleUnavailableWindowDto[];
};

type VehicleRateDto = {
  key: string;
  label: string;
  value: string;
  amount: number;
  unit: VehicleRate["unit"];
};

type VehicleUnavailableWindowDto = {
  id: string;
  vehicleSlug: string;
  status: BookingStatus;
  startDate: string;
  endDate: string;
};

type VehicleDetailDto = VehicleCardDto & {
  detailTitle: string;
  description: string;
  gallery: Array<{
    src: string;
    alt: string;
  }>;
  rates: VehicleRateDto[];
  recommendedVehicles: VehicleCardDto[];
};

type VehicleListOptions = {
  featuredOnly?: boolean;
};

type VehicleSource = VehicleDocument | VehicleRecord;

const vehicleMetaFallbackBySlug: Record<
  string,
  {
    brand: LocalizedString;
    carType: LocalizedString;
    engineType?: LocalizedString;
    transmission: LocalizedString;
  }
> = {
  "porsche-911-gt3-rs": {
    brand: {
      ru: "Porsche",
      en: "Porsche",
    },
    carType: {
      ru: "Спорт",
      en: "Sport",
    },
    transmission: {
      ru: "Автомат",
      en: "Automatic",
    },
  },
  "mercedes-amg-gt": {
    brand: {
      ru: "Mercedes",
      en: "Mercedes",
    },
    carType: {
      ru: "Спорт",
      en: "Sport",
    },
    transmission: {
      ru: "Автомат",
      en: "Automatic",
    },
  },
  "audi-r8": {
    brand: {
      ru: "Audi",
      en: "Audi",
    },
    carType: {
      ru: "Спорт",
      en: "Sport",
    },
    transmission: {
      ru: "Механика",
      en: "Manual",
    },
  },
  "aston-martin-vantage": {
    brand: {
      ru: "Aston Martin",
      en: "Aston Martin",
    },
    carType: {
      ru: "Люкс",
      en: "Luxury",
    },
    transmission: {
      ru: "Автомат",
      en: "Automatic",
    },
  },
  "mclaren-650s": {
    brand: {
      ru: "McLaren",
      en: "McLaren",
    },
    carType: {
      ru: "Люкс",
      en: "Luxury",
    },
    transmission: {
      ru: "Автомат",
      en: "Automatic",
    },
  },
  "lamborghini-huracan": {
    brand: {
      ru: "Lamborghini",
      en: "Lamborghini",
    },
    carType: {
      ru: "Люкс",
      en: "Luxury",
    },
    transmission: {
      ru: "Автомат",
      en: "Automatic",
    },
  },
  "ferrari-488-gtb": {
    brand: {
      ru: "Ferrari",
      en: "Ferrari",
    },
    carType: {
      ru: "Люкс",
      en: "Luxury",
    },
    transmission: {
      ru: "Автомат",
      en: "Automatic",
    },
  },
  "chevrolet-corvette": {
    brand: {
      ru: "Chevrolet",
      en: "Chevrolet",
    },
    carType: {
      ru: "Спорт",
      en: "Sport",
    },
    transmission: {
      ru: "Автомат",
      en: "Automatic",
    },
  },
};

const publicUnavailableBookingStatuses: BookingStatus[] = [
  "pending",
  "confirmed",
  "prepared",
  "active",
];

function getLocalizedString(value: LocalizedString, locale: Locale): string {
  return value[locale] || value.en || value.ru;
}

function getVehicleMeta(vehicle: VehicleSource) {
  return {
    brand: vehicle.brand || vehicleMetaFallbackBySlug[vehicle.slug]?.brand || vehicle.name,
    carType:
      vehicle.carType ||
      vehicleMetaFallbackBySlug[vehicle.slug]?.carType || {
        ru: "Спорт",
        en: "Sport",
      },
    engineType:
      vehicle.engineType ||
      vehicleMetaFallbackBySlug[vehicle.slug]?.engineType ||
      getVehicleEngineTypeFallback(vehicle.slug, vehicle.name),
    transmission:
      vehicle.transmission ||
      vehicleMetaFallbackBySlug[vehicle.slug]?.transmission || {
        ru: "Автомат",
        en: "Automatic",
      },
  };
}

function normalizeComparableText(value: string): string {
  return value.toLowerCase().replace(/[^\p{L}\p{N}\s]+/gu, " ").replace(/\s+/g, " ").trim();
}

function getComparableVehicleMeta(vehicle: VehicleSource) {
  const meta = getVehicleMeta(vehicle);

  return {
    brand: normalizeComparableText(getLocalizedString(meta.brand, "en")),
    carType: normalizeComparableText(getLocalizedString(meta.carType, "en")),
    transmission: normalizeComparableText(getLocalizedString(meta.transmission, "en")),
  };
}

function getRelativeScore(baseValue: number, candidateValue: number, maxScore: number): number {
  const divisor = Math.max(baseValue, candidateValue, 1);
  const diffRatio = Math.abs(baseValue - candidateValue) / divisor;
  return Math.max(0, maxScore - diffRatio * maxScore);
}

function getAbsoluteScore(diff: number, tolerance: number, maxScore: number): number {
  return Math.max(0, maxScore - (diff / tolerance) * maxScore);
}

function getVehicleRecommendationScore(source: VehicleSource, candidate: VehicleSource): number {
  const sourceMeta = getComparableVehicleMeta(source);
  const candidateMeta = getComparableVehicleMeta(candidate);

  let score = 0;

  if (sourceMeta.brand && sourceMeta.brand === candidateMeta.brand) {
    score += 30;
  }

  if (sourceMeta.carType && sourceMeta.carType === candidateMeta.carType) {
    score += 24;
  }

  if (sourceMeta.transmission && sourceMeta.transmission === candidateMeta.transmission) {
    score += 8;
  }

  score += getRelativeScore(
    getDisplayDailyRateUsd(source.rates),
    getDisplayDailyRateUsd(candidate.rates),
    20
  );
  score += getAbsoluteScore(Math.abs(source.topSpeedKph - candidate.topSpeedKph), 120, 10);
  score += getAbsoluteScore(
    Math.abs(source.zeroToHundredSeconds - candidate.zeroToHundredSeconds),
    3.5,
    10,
  );
  score += getAbsoluteScore(Math.abs(source.horsepower - candidate.horsepower), 350, 10);

  if (candidate.isFeatured) {
    score += 3;
  }

  return score;
}

function formatUsd(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatFromPrice(amount: number, locale: Locale): string {
  if (amount <= 0) {
    return locale === "ru" ? "цена по запросу" : "price on request";
  }

  const formattedAmount = formatUsd(amount);
  return locale === "ru" ? `от ${formattedAmount}/день` : `from ${formattedAmount}/day`;
}

function formatTopSpeed(value: number, locale: Locale): string {
  return locale === "ru" ? `${value} км/ч` : `${value} km/h`;
}

function formatAcceleration(value: number, locale: Locale): string {
  return locale === "ru" ? `${value} сек` : `${value} sec`;
}

function formatHorsepower(value: number, locale: Locale): string {
  return locale === "ru" ? `${value} л.с.` : `${value} hp`;
}

function formatRateValue(amount: number, unit: "hour" | "day" | "fixed", locale: Locale): string {
  const formattedAmount = formatUsd(amount);

  if (unit === "hour") {
    return locale === "ru" ? `${formattedAmount}/час` : `${formattedAmount}/hr`;
  }

  if (unit === "day") {
    return locale === "ru" ? `${formattedAmount}/день` : `${formattedAmount}/day`;
  }

  return formattedAmount;
}

function buildGalleryAlt(vehicle: VehicleSource, locale: Locale, index: number): string {
  const name = getLocalizedString(vehicle.name, locale);
  return locale === "ru" ? `${name}, фото ${index + 1}` : `${name}, photo ${index + 1}`;
}

function getVehicleId(vehicle: VehicleSource): string {
  return "id" in vehicle ? vehicle.id : vehicle.slug;
}

function buildVehicleRateDtos(vehicle: VehicleSource, locale: Locale): VehicleRateDto[] {
  return vehicle.rates.map((rate) => ({
    key: rate.key,
    label: getLocalizedString(rate.label, locale),
    value: formatRateValue(rate.amount, rate.unit, locale),
    amount: rate.amount,
    unit: rate.unit,
  }));
}

async function getUnavailableWindowsByVehicleSlug(
  vehicleSlugs: string[],
): Promise<Map<string, VehicleUnavailableWindowDto[]>> {
  const uniqueVehicleSlugs = Array.from(new Set(vehicleSlugs.map((slug) => slug.trim().toLowerCase()).filter(Boolean)));
  const windowsByVehicleSlug = new Map<string, VehicleUnavailableWindowDto[]>();

  if (!uniqueVehicleSlugs.length) {
    return windowsByVehicleSlug;
  }

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const bookings = await BookingModel.find({
    vehicleSlug: {
      $in: uniqueVehicleSlugs,
    },
    status: {
      $in: publicUnavailableBookingStatuses,
    },
    dropoffDate: {
      $gte: todayStart,
    },
  })
    .select({
      vehicleSlug: 1,
      status: 1,
      pickupDate: 1,
      dropoffDate: 1,
    })
    .sort({
      pickupDate: 1,
      createdAt: -1,
    })
    .exec();

  bookings.forEach((booking) => {
    const list = windowsByVehicleSlug.get(booking.vehicleSlug) || [];

    if (list.length >= 3) {
      return;
    }

    list.push({
      id: booking.id,
      vehicleSlug: booking.vehicleSlug,
      status: booking.status,
      startDate: booking.pickupDate.toISOString(),
      endDate: booking.dropoffDate.toISOString(),
    });

    windowsByVehicleSlug.set(booking.vehicleSlug, list);
  });

  return windowsByVehicleSlug;
}

function buildVehicleCardDto(
  vehicle: VehicleSource,
  locale: Locale,
  unavailableWindows: VehicleUnavailableWindowDto[] = [],
): VehicleCardDto {
  const meta = getVehicleMeta(vehicle);
  const comparisonSpecs = getVehicleComparisonSpecsFallback(
    vehicle.slug,
    vehicle.name,
    vehicle.horsepower,
  );
  const dailyPriceUsd = getDisplayDailyRateUsd(vehicle.rates);

  return {
    _id: getVehicleId(vehicle),
    slug: vehicle.slug,
    isFeatured: vehicle.isFeatured,
    name: getLocalizedString(vehicle.name, locale),
    brand: getLocalizedString(meta.brand, locale),
    carType: getLocalizedString(meta.carType, locale),
    engineType: getLocalizedString(meta.engineType, locale),
    drivetrain: getLocalizedString(vehicle.drivetrain || comparisonSpecs.drivetrain, locale),
    transmission: getLocalizedString(meta.transmission, locale),
    image: vehicle.cardImage.src,
    imageAlt: getLocalizedString(vehicle.name, locale),
    highlights: [
      formatTopSpeed(vehicle.topSpeedKph, locale),
      formatAcceleration(vehicle.zeroToHundredSeconds, locale),
      formatHorsepower(vehicle.horsepower, locale),
    ],
    horsepower: vehicle.horsepower,
    topSpeedKph: vehicle.topSpeedKph,
    zeroToHundredSeconds: vehicle.zeroToHundredSeconds,
    trunkVolumeLiters: vehicle.trunkVolumeLiters || comparisonSpecs.trunkVolumeLiters,
    securityDepositUsd: vehicle.securityDepositUsd || comparisonSpecs.securityDepositUsd,
    priceLabel: formatFromPrice(dailyPriceUsd, locale),
    dailyPriceUsd,
    gallery: vehicle.gallery.map((image, index) => ({
      src: image.src,
      alt: buildGalleryAlt(vehicle, locale, index),
    })),
    rates: buildVehicleRateDtos(vehicle, locale),
    unavailableWindows,
  };
}

function buildVehicleDetailDto(
  vehicle: VehicleSource,
  locale: Locale,
  recommendedVehicles: VehicleCardDto[],
  unavailableWindows: VehicleUnavailableWindowDto[] = [],
): VehicleDetailDto {
  return {
    ...buildVehicleCardDto(vehicle, locale, unavailableWindows),
    detailTitle: getLocalizedString(vehicle.detailTitle, locale),
    description: getLocalizedString(vehicle.description, locale),
    gallery: vehicle.gallery.map((image, index) => ({
      src: image.src,
      alt: buildGalleryAlt(vehicle, locale, index),
    })),
    rates: buildVehicleRateDtos(vehicle, locale),
    recommendedVehicles,
  };
}

function getRecommendedVehicleCards(
  vehicle: VehicleSource,
  vehicles: VehicleSource[],
  locale: Locale,
  unavailableWindowsByVehicleSlug: Map<string, VehicleUnavailableWindowDto[]>,
  limit = 4,
): VehicleCardDto[] {
  return vehicles
    .filter((candidate) => candidate.slug !== vehicle.slug)
    .map((candidate) => ({
      candidate,
      score: getVehicleRecommendationScore(vehicle, candidate),
    }))
    .sort((left, right) => {
      if (right.score !== left.score) {
        return right.score - left.score;
      }

      const sourcePrice = getDisplayDailyRateUsd(vehicle.rates);
      const priceDiff =
        Math.abs(sourcePrice - getDisplayDailyRateUsd(left.candidate.rates)) -
        Math.abs(sourcePrice - getDisplayDailyRateUsd(right.candidate.rates));

      if (priceDiff !== 0) {
        return priceDiff;
      }

      return left.candidate.sortOrder - right.candidate.sortOrder;
    })
    .slice(0, limit)
    .map(({ candidate }) =>
      buildVehicleCardDto(candidate, locale, unavailableWindowsByVehicleSlug.get(candidate.slug) || []),
    );
}


async function queryVehicles(options: VehicleListOptions = {}): Promise<VehicleSource[]> {
  
  const query = VehicleModel.find({
    isPublished: true,
    ...(options.featuredOnly ? { isFeatured: true } : {}),
  }).sort({
    sortOrder: 1,
    createdAt: -1,
  });

  return query.exec();
}

export async function getVehicles(locale: Locale): Promise<VehicleCardDto[]> {
  const vehicles = await queryVehicles();
  const unavailableWindowsByVehicleSlug = await getUnavailableWindowsByVehicleSlug(
    vehicles.map((vehicle) => vehicle.slug),
  );

  return vehicles.map((vehicle) =>
    buildVehicleCardDto(vehicle, locale, unavailableWindowsByVehicleSlug.get(vehicle.slug) || []),
  );
}

export async function getFeaturedVehicles(locale: Locale): Promise<VehicleCardDto[]> {
  const vehicles = await queryVehicles({ featuredOnly: true });
  const unavailableWindowsByVehicleSlug = await getUnavailableWindowsByVehicleSlug(
    vehicles.map((vehicle) => vehicle.slug),
  );

  return vehicles.map((vehicle) =>
    buildVehicleCardDto(vehicle, locale, unavailableWindowsByVehicleSlug.get(vehicle.slug) || []),
  );
}

export async function getVehicleBySlug(slug: string, locale: Locale): Promise<VehicleDetailDto | null> {
  const normalizedSlug = slug.trim().toLowerCase();

  if (!normalizedSlug) {
    return null;
  }

  const vehicles = await queryVehicles();
  const vehicle = vehicles.find((item) => item.slug === normalizedSlug) || null;

  if (!vehicle) {
    return null;
  }

  const unavailableWindowsByVehicleSlug = await getUnavailableWindowsByVehicleSlug(
    vehicles.map((item) => item.slug),
  );

  return buildVehicleDetailDto(
    vehicle,
    locale,
    getRecommendedVehicleCards(vehicle, vehicles, locale, unavailableWindowsByVehicleSlug),
    unavailableWindowsByVehicleSlug.get(vehicle.slug) || [],
  );
}
