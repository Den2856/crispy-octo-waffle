import { Types } from "mongoose";
import { getDatabaseState } from "../config/db.js";
import { AppError } from "../middleware/error.middleware.js";
import { BookingModel } from "../models/booking.model.js";
import {
  OfferModel,
  offerApplyScopes,
  offerAudiences,
  offerDiscountTypes,
  type OfferApplyScope,
  type OfferAudience,
  type OfferDiscountType,
  type OfferDocument,
  type OfferRecord,
} from "../models/offer.model.js";
import type { LocalizedString } from "../models/vehicle.model.js";
import type { Locale } from "../types/locale.js";
import type { PublicUser } from "./auth.service.js";

type OfferSource = OfferDocument | OfferRecord;

export type OfferListFilters = {
  activeOnly?: boolean;
  vehicleSlug?: string;
  serviceSlug?: string;
};

export type PromoValidationInput = {
  promoCode: string;
  vehicleSlug: string;
  serviceSlug?: string;
  rentalDays: number;
  subtotalUsd: number;
  locale: Locale;
};

export type PromoValidationResult = {
  valid: boolean;
  message: string;
  discountUsd: number;
  finalTotalUsd: number;
  offer: OfferPreviewDto | null;
};

export type AdminPromoCodeInput = {
  code: string;
  titleRu: string;
  titleEn: string;
  excerptRu: string;
  excerptEn: string;
  descriptionRu: string;
  descriptionEn: string;
  image: string;
  imageAltRu: string;
  imageAltEn: string;
  badgeRu: string;
  badgeEn: string;
  discountType: string;
  discountValue: number;
  applyScope: string;
  audience: string;
  vehicleSlugs: string[];
  serviceSlugs: string[];
  assignedEmails: string[];
  minRentalDays: number;
  minSubtotalUsd: number;
  maxTotalUses: number | null;
  maxUsesPerUser: number;
  termsRu: string;
  termsEn: string;
  startsAt: string;
  endsAt: string | null;
  isPublished: boolean;
};

type PromoUserStats = {
  orderCount: number;
  totalSpentUsd: number;
};

export type OfferPreviewDto = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  image: string;
  imageAlt: string;
  badge: string;
  promoCode: string;
  discountType: OfferDiscountType;
  discountValue: number;
  applyScope: OfferApplyScope;
  audience: OfferAudience;
  vehicleSlugs: string[];
  serviceSlugs: string[];
  minRentalDays: number;
  minSubtotalUsd: number;
  maxTotalUses: number | null;
  maxUsesPerUser: number;
  usageCount: number;
  startsAt: string;
  endsAt: string | null;
  isActive: boolean;
  isEligible: boolean;
  eligibilityReason: string;
};

export type OfferDto = OfferPreviewDto & {
  description: string[];
  terms: string[];
  relatedOffers: OfferPreviewDto[];
};

export type AdminPromoCodeDto = OfferDto & {
  isPublished: boolean;
  assignedEmails: string[];
  assignedUserIds: string[];
  redemptions: Array<{
    userId: string | null;
    email: string;
    bookingId: string | null;
    discountUsd: number;
    redeemedAt: string;
  }>;
  localized: {
    title: LocalizedString;
    excerpt: LocalizedString;
    imageAlt: LocalizedString;
    badge: LocalizedString;
    description: LocalizedString[];
    terms: LocalizedString[];
  };
};

export function isOfferDiscountType(value: string): value is OfferDiscountType {
  return offerDiscountTypes.includes(value as OfferDiscountType);
}

export function isOfferApplyScope(value: string): value is OfferApplyScope {
  return offerApplyScopes.includes(value as OfferApplyScope);
}

export function isOfferAudience(value: string): value is OfferAudience {
  return offerAudiences.includes(value as OfferAudience);
}

function getLocalizedString(value: LocalizedString, locale: Locale): string {
  return value[locale] || value.en || value.ru;
}

function normalizeCode(value: string | undefined): string {
  return (value || "").trim().toUpperCase();
}

function normalizeSlug(value: string | undefined): string {
  return (value || "").trim().toLowerCase();
}

function normalizeSlugs(values: string[] | undefined): string[] {
  return Array.from(
    new Set((values || []).map((value) => normalizeSlug(value)).filter(Boolean))
  );
}

function normalizeEmails(values: string[] | undefined): string[] {
  return Array.from(
    new Set((values || []).map((value) => value.trim().toLowerCase()).filter(Boolean))
  );
}

function slugFromCode(code: string): string {
  return code
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function parseDate(value: string, label: string): Date {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw new AppError(`${label} is invalid`, 400);
  }

  return date;
}

function toLocalizedList(ru: string, en: string): LocalizedString[] {
  const ruItems = ru
    .split("\n")
    .map((value) => value.trim())
    .filter(Boolean);
  const enItems = en
    .split("\n")
    .map((value) => value.trim())
    .filter(Boolean);
  const maxLength = Math.max(ruItems.length, enItems.length);

  return Array.from({ length: maxLength }, (_, index) => ({
    ru: ruItems[index] || enItems[index] || "",
    en: enItems[index] || ruItems[index] || "",
  })).filter((item) => item.ru || item.en);
}

function getSourceId(source: OfferSource): string {
  const maybeDocument = source as OfferDocument;
  return maybeDocument.id || source.slug;
}

function isOfferActive(source: OfferSource, now = new Date()): boolean {
  return source.startsAt <= now && (!source.endsAt || source.endsAt >= now);
}

async function getUserPromoStats(user: PublicUser | null): Promise<PromoUserStats> {
  if (!user || !Types.ObjectId.isValid(user.id) || getDatabaseState() !== "connected") {
    return {
      orderCount: 0,
      totalSpentUsd: 0,
    };
  }

  const userId = new Types.ObjectId(user.id);
  const bookings = await BookingModel.find({
    userId,
    status: {
      $ne: "cancelled",
    },
  })
    .select("totalAmountUsd")
    .exec();

  return {
    orderCount: bookings.length,
    totalSpentUsd: bookings.reduce((total, booking) => total + (booking.totalAmountUsd || 0), 0),
  };
}

function getAudienceReason(source: OfferSource, locale: Locale): string {
  const reasons: Record<OfferAudience, { ru: string; en: string }> = {
    public: {
      ru: "Доступен всем клиентам.",
      en: "Available to every client.",
    },
    authenticated: {
      ru: "Войдите в аккаунт, чтобы использовать код.",
      en: "Sign in to use this code.",
    },
    first_booking: {
      ru: "Доступен только для первого заказа.",
      en: "Available only for the first booking.",
    },
    returning: {
      ru: "Доступен клиентам с предыдущими заказами.",
      en: "Available to clients with previous bookings.",
    },
    personal: {
      ru: "Персональный промокод для выбранных клиентов.",
      en: "Personal promo code for selected clients.",
    },
  };

  return reasons[source.audience][locale];
}

function isPersonalOfferAssigned(source: OfferSource, user: PublicUser | null): boolean {
  if (!user) {
    return false;
  }

  const userId = Types.ObjectId.isValid(user.id) ? user.id : "";
  const email = user.email.trim().toLowerCase();

  return (
    source.assignedUserIds.some((id) => id.toString() === userId) ||
    source.assignedEmails.includes(email)
  );
}

function getAudienceEligibility(
  source: OfferSource,
  user: PublicUser | null,
  stats: PromoUserStats,
  locale: Locale
) {
  if (source.audience === "public") {
    return {
      eligible: true,
      reason: getAudienceReason(source, locale),
    };
  }

  if (source.audience === "authenticated") {
    return {
      eligible: Boolean(user),
      reason: getAudienceReason(source, locale),
    };
  }

  if (source.audience === "first_booking") {
    return {
      eligible: stats.orderCount === 0,
      reason: getAudienceReason(source, locale),
    };
  }

  if (source.audience === "returning") {
    return {
      eligible: stats.orderCount > 0,
      reason: getAudienceReason(source, locale),
    };
  }

  return {
    eligible: isPersonalOfferAssigned(source, user),
    reason: getAudienceReason(source, locale),
  };
}

function getScopeEligibility(
  source: OfferSource,
  vehicleSlug: string,
  serviceSlug: string,
  locale: Locale
) {
  if (source.applyScope === "all" || source.applyScope === "category") {
    return {
      eligible: true,
      reason: "",
    };
  }

  if (source.applyScope === "vehicle") {
    const eligible = !source.vehicleSlugs.length || source.vehicleSlugs.includes(vehicleSlug);

    return {
      eligible,
      reason:
        locale === "ru"
          ? "Промокод доступен только для выбранных автомобилей."
          : "This promo code is available only for selected vehicles.",
    };
  }

  const eligible = !source.serviceSlugs.length || source.serviceSlugs.includes(serviceSlug);

  return {
    eligible,
    reason:
      locale === "ru"
        ? "Промокод доступен только для выбранных сервисов."
        : "This promo code is available only for selected services.",
  };
}

function getUsageEligibility(source: OfferSource, user: PublicUser | null, locale: Locale) {
  if (source.maxTotalUses !== null && source.usageCount >= source.maxTotalUses) {
    return {
      eligible: false,
      reason:
        locale === "ru"
          ? "Лимит использований промокода уже исчерпан."
          : "This promo code has reached its usage limit.",
    };
  }

  if (!user) {
    return {
      eligible: true,
      reason: "",
    };
  }

  const userId = Types.ObjectId.isValid(user.id) ? user.id : "";
  const email = user.email.trim().toLowerCase();
  const userRedemptionCount = source.redemptions.filter(
    (redemption) =>
      (userId && redemption.userId?.toString() === userId) ||
      (email && redemption.email === email)
  ).length;

  if (userRedemptionCount >= source.maxUsesPerUser) {
    return {
      eligible: false,
      reason:
        locale === "ru"
          ? "Вы уже использовали этот промокод."
          : "You have already used this promo code.",
    };
  }

  return {
    eligible: true,
    reason: "",
  };
}

function getConditionsEligibility(
  source: OfferSource,
  rentalDays: number,
  subtotalUsd: number,
  locale: Locale
) {
  if (rentalDays < source.minRentalDays) {
    return {
      eligible: false,
      reason:
        locale === "ru"
          ? `Минимальный срок аренды для промокода: ${source.minRentalDays} дн.`
          : `Minimum rental duration for this code is ${source.minRentalDays} day(s).`,
    };
  }

  if (subtotalUsd < source.minSubtotalUsd) {
    return {
      eligible: false,
      reason:
        locale === "ru"
          ? `Минимальная сумма расчёта для промокода: ${source.minSubtotalUsd}$.`
          : `Minimum estimate for this code is $${source.minSubtotalUsd}.`,
    };
  }

  return {
    eligible: true,
    reason: "",
  };
}

function getOfferEligibility(
  source: OfferSource,
  locale: Locale,
  user: PublicUser | null,
  stats: PromoUserStats,
  options: {
    vehicleSlug?: string;
    serviceSlug?: string;
    rentalDays?: number;
    subtotalUsd?: number;
    strictConditions?: boolean;
  } = {}
) {
  if (!source.isPublished) {
    return {
      eligible: false,
      reason: locale === "ru" ? "Промокод отключён." : "Promo code is disabled.",
    };
  }

  if (!isOfferActive(source)) {
    return {
      eligible: false,
      reason:
        locale === "ru" ? "Промокод сейчас не активен." : "Promo code is not active right now.",
    };
  }

  const audienceEligibility = getAudienceEligibility(source, user, stats, locale);

  if (!audienceEligibility.eligible) {
    return audienceEligibility;
  }

  const usageEligibility = getUsageEligibility(source, user, locale);

  if (!usageEligibility.eligible) {
    return usageEligibility;
  }

  const vehicleSlug = normalizeSlug(options.vehicleSlug);
  const serviceSlug = normalizeSlug(options.serviceSlug);

  if (vehicleSlug || serviceSlug) {
    const scopeEligibility = getScopeEligibility(source, vehicleSlug, serviceSlug, locale);

    if (!scopeEligibility.eligible) {
      return scopeEligibility;
    }
  }

  if (options.strictConditions) {
    const conditionsEligibility = getConditionsEligibility(
      source,
      Math.max(1, Number(options.rentalDays) || 1),
      Math.max(0, Number(options.subtotalUsd) || 0),
      locale
    );

    if (!conditionsEligibility.eligible) {
      return conditionsEligibility;
    }
  }

  return {
    eligible: true,
    reason: getAudienceReason(source, locale),
  };
}

function buildOfferPreviewDto(
  source: OfferSource,
  locale: Locale,
  eligibility = {
    eligible: true,
    reason: "",
  }
): OfferPreviewDto {
  return {
    id: getSourceId(source),
    slug: source.slug,
    title: getLocalizedString(source.title, locale),
    excerpt: getLocalizedString(source.excerpt, locale),
    image: source.image,
    imageAlt: getLocalizedString(source.imageAlt, locale),
    badge: getLocalizedString(source.badge, locale),
    promoCode: source.promoCode,
    discountType: source.discountType,
    discountValue: source.discountValue,
    applyScope: source.applyScope,
    audience: source.audience,
    vehicleSlugs: source.vehicleSlugs,
    serviceSlugs: source.serviceSlugs,
    minRentalDays: source.minRentalDays,
    minSubtotalUsd: source.minSubtotalUsd,
    maxTotalUses: source.maxTotalUses,
    maxUsesPerUser: source.maxUsesPerUser,
    usageCount: source.usageCount,
    startsAt: source.startsAt.toISOString(),
    endsAt: source.endsAt ? source.endsAt.toISOString() : null,
    isActive: isOfferActive(source),
    isEligible: eligibility.eligible,
    eligibilityReason: eligibility.reason,
  };
}

function buildOfferDto(
  source: OfferSource,
  locale: Locale,
  relatedOffers: OfferPreviewDto[],
  eligibility = {
    eligible: true,
    reason: "",
  }
): OfferDto {
  return {
    ...buildOfferPreviewDto(source, locale, eligibility),
    description: source.description.map((paragraph) => getLocalizedString(paragraph, locale)),
    terms: source.terms.map((term) => getLocalizedString(term, locale)),
    relatedOffers,
  };
}

function buildAdminPromoCodeDto(source: OfferSource): AdminPromoCodeDto {
  return {
    ...buildOfferDto(source, "ru", []),
    isPublished: source.isPublished,
    assignedEmails: source.assignedEmails,
    assignedUserIds: source.assignedUserIds.map((id) => id.toString()),
    redemptions: source.redemptions.map((redemption) => ({
      userId: redemption.userId ? redemption.userId.toString() : null,
      email: redemption.email,
      bookingId: redemption.bookingId ? redemption.bookingId.toString() : null,
      discountUsd: redemption.discountUsd,
      redeemedAt: redemption.redeemedAt.toISOString(),
    })),
    localized: {
      title: source.title,
      excerpt: source.excerpt,
      imageAlt: source.imageAlt,
      badge: source.badge,
      description: source.description,
      terms: source.terms,
    },
  };
}

function sortOffers(left: OfferSource, right: OfferSource): number {
  if (left.sortOrder !== right.sortOrder) {
    return left.sortOrder - right.sortOrder;
  }

  return right.startsAt.getTime() - left.startsAt.getTime();
}

function matchesOfferFilters(source: OfferSource, filters: OfferListFilters): boolean {
  if (!source.isPublished) {
    return false;
  }

  if (filters.activeOnly !== false && !isOfferActive(source)) {
    return false;
  }

  const vehicleSlug = normalizeSlug(filters.vehicleSlug);
  const serviceSlug = normalizeSlug(filters.serviceSlug);

  if (vehicleSlug && source.applyScope === "vehicle" && source.vehicleSlugs.length) {
    return source.vehicleSlugs.includes(vehicleSlug);
  }

  if (serviceSlug && source.applyScope === "service" && source.serviceSlugs.length) {
    return source.serviceSlugs.includes(serviceSlug);
  }

  return true;
}

async function queryOffers(includeUnpublished = false): Promise<OfferSource[]> {
  if (getDatabaseState() !== "connected") {
    return [];
  }

  return OfferModel.find(includeUnpublished ? {} : { isPublished: true })
    .sort({
      sortOrder: 1,
      startsAt: -1,
    })
    .exec();
}

function getRelatedOffers(
  source: OfferSource,
  offers: OfferSource[],
  locale: Locale,
  user: PublicUser | null,
  stats: PromoUserStats,
  limit = 3
): OfferPreviewDto[] {
  return offers
    .filter((offer) => offer.slug !== source.slug && offer.isPublished)
    .map((offer) => ({
      offer,
      eligibility: getOfferEligibility(offer, locale, user, stats),
      score:
        (offer.applyScope === source.applyScope ? 5 : 0) +
        offer.vehicleSlugs.filter((slug) => source.vehicleSlugs.includes(slug)).length * 3 +
        offer.serviceSlugs.filter((slug) => source.serviceSlugs.includes(slug)).length * 4 +
        (isOfferActive(offer) ? 2 : 0),
    }))
    .filter(({ eligibility }) => eligibility.eligible)
    .sort((left, right) => {
      if (right.score !== left.score) {
        return right.score - left.score;
      }

      return sortOffers(left.offer, right.offer);
    })
    .slice(0, limit)
    .map(({ offer, eligibility }) => buildOfferPreviewDto(offer, locale, eligibility));
}

function getDiscountUsd(source: OfferSource, subtotalUsd: number): number {
  const subtotal = Math.max(0, subtotalUsd);
  const discount =
    source.discountType === "percent"
      ? subtotal * (Math.min(100, Math.max(0, source.discountValue)) / 100)
      : source.discountValue;

  return Math.min(subtotal, Math.max(0, Math.round(discount)));
}

function assertAdminUser(user: PublicUser | null): asserts user is PublicUser {
  if (!user) {
    throw new AppError("Unauthorized", 401);
  }

  if (user.role !== "admin") {
    throw new AppError("Forbidden", 403);
  }
}

function buildOfferRecordFromInput(input: AdminPromoCodeInput, existing?: OfferSource): OfferRecord {
  const promoCode = normalizeCode(input.code);

  if (!promoCode) {
    throw new AppError("Promo code is required", 400);
  }

  if (!isOfferDiscountType(input.discountType)) {
    throw new AppError("Discount type is invalid", 400);
  }

  if (!isOfferApplyScope(input.applyScope)) {
    throw new AppError("Apply scope is invalid", 400);
  }

  if (!isOfferAudience(input.audience)) {
    throw new AppError("Audience is invalid", 400);
  }

  if (!input.titleRu.trim() || !input.titleEn.trim()) {
    throw new AppError("Promo title requires ru and en values", 400);
  }

  const startsAt = parseDate(input.startsAt, "Start date");
  const endsAt = input.endsAt ? parseDate(input.endsAt, "End date") : null;

  if (endsAt && endsAt <= startsAt) {
    throw new AppError("End date must be after start date", 400);
  }

  return {
    slug: existing?.slug || slugFromCode(promoCode),
    sortOrder: existing?.sortOrder || 100,
    isPublished: input.isPublished,
    title: {
      ru: input.titleRu.trim(),
      en: input.titleEn.trim(),
    },
    excerpt: {
      ru: input.excerptRu.trim(),
      en: input.excerptEn.trim(),
    },
    description: toLocalizedList(input.descriptionRu, input.descriptionEn),
    image: input.image.trim() || "/hero.png",
    imageAlt: {
      ru: input.imageAltRu.trim() || input.titleRu.trim(),
      en: input.imageAltEn.trim() || input.titleEn.trim(),
    },
    badge: {
      ru: input.badgeRu.trim() || promoCode,
      en: input.badgeEn.trim() || promoCode,
    },
    promoCode,
    discountType: input.discountType,
    discountValue: Math.max(0, Number(input.discountValue) || 0),
    applyScope: input.applyScope,
    audience: input.audience,
    vehicleSlugs: normalizeSlugs(input.vehicleSlugs),
    serviceSlugs: normalizeSlugs(input.serviceSlugs),
    assignedUserIds: existing?.assignedUserIds || [],
    assignedEmails: normalizeEmails(input.assignedEmails),
    minRentalDays: Math.max(1, Number(input.minRentalDays) || 1),
    minSubtotalUsd: Math.max(0, Number(input.minSubtotalUsd) || 0),
    maxTotalUses:
      input.maxTotalUses && input.maxTotalUses > 0 ? Math.round(input.maxTotalUses) : null,
    maxUsesPerUser: Math.max(1, Number(input.maxUsesPerUser) || 1),
    usageCount: existing?.usageCount || 0,
    redemptions: existing?.redemptions || [],
    terms: toLocalizedList(input.termsRu, input.termsEn),
    startsAt,
    endsAt,
  };
}

export async function getOffers(
  locale: Locale,
  filters: OfferListFilters = {},
  user: PublicUser | null = null
): Promise<OfferPreviewDto[]> {
  const [offers, stats] = await Promise.all([queryOffers(), getUserPromoStats(user)]);

  return offers
    .filter((offer) => matchesOfferFilters(offer, filters))
    .map((offer) => ({
      offer,
      eligibility: getOfferEligibility(offer, locale, user, stats, {
        vehicleSlug: filters.vehicleSlug,
        serviceSlug: filters.serviceSlug,
      }),
    }))
    .filter(({ offer, eligibility }) => offer.audience !== "personal" || eligibility.eligible)
    .sort((left, right) => sortOffers(left.offer, right.offer))
    .map(({ offer, eligibility }) => buildOfferPreviewDto(offer, locale, eligibility));
}

export async function getOfferBySlug(
  slug: string,
  locale: Locale,
  user: PublicUser | null = null
): Promise<OfferDto | null> {
  const normalizedSlug = normalizeSlug(slug);

  if (!normalizedSlug) {
    return null;
  }

  const [offers, stats] = await Promise.all([queryOffers(), getUserPromoStats(user)]);
  const offer = offers.find((item) => item.slug === normalizedSlug && item.isPublished) || null;

  if (!offer) {
    return null;
  }

  const eligibility = getOfferEligibility(offer, locale, user, stats);
  return buildOfferDto(
    offer,
    locale,
    getRelatedOffers(offer, offers, locale, user, stats),
    eligibility
  );
}

export async function validatePromoCode(
  input: PromoValidationInput,
  user: PublicUser | null
): Promise<PromoValidationResult> {
  const promoCode = normalizeCode(input.promoCode);
  const subtotalUsd = Math.max(0, Number(input.subtotalUsd) || 0);

  if (!promoCode) {
    return {
      valid: false,
      message:
        input.locale === "ru" ? "Введите промокод." : "Enter a promo code.",
      discountUsd: 0,
      finalTotalUsd: subtotalUsd,
      offer: null,
    };
  }

  const [offers, stats] = await Promise.all([queryOffers(), getUserPromoStats(user)]);
  const offer = offers.find((item) => item.promoCode === promoCode && item.isPublished) || null;

  if (!offer) {
    return {
      valid: false,
      message:
        input.locale === "ru" ? "Промокод не найден." : "Promo code was not found.",
      discountUsd: 0,
      finalTotalUsd: subtotalUsd,
      offer: null,
    };
  }

  const eligibility = getOfferEligibility(offer, input.locale, user, stats, {
    vehicleSlug: input.vehicleSlug,
    serviceSlug: input.serviceSlug,
    rentalDays: input.rentalDays,
    subtotalUsd,
    strictConditions: true,
  });
  const offerDto = buildOfferPreviewDto(offer, input.locale, eligibility);

  if (!eligibility.eligible) {
    return {
      valid: false,
      message: eligibility.reason,
      discountUsd: 0,
      finalTotalUsd: subtotalUsd,
      offer: offerDto,
    };
  }

  const discountUsd = getDiscountUsd(offer, subtotalUsd);

  return {
    valid: true,
    message:
      input.locale === "ru"
        ? `Промокод ${promoCode} применён.`
        : `Promo code ${promoCode} applied.`,
    discountUsd,
    finalTotalUsd: Math.max(0, subtotalUsd - discountUsd),
    offer: offerDto,
  };
}

export async function recordPromoRedemption(input: {
  promoCode: string;
  user: PublicUser | null;
  bookingId: string;
  discountUsd: number;
}): Promise<void> {
  if (getDatabaseState() !== "connected") {
    return;
  }

  const promoCode = normalizeCode(input.promoCode);

  if (!promoCode || input.discountUsd <= 0) {
    return;
  }

  await OfferModel.updateOne(
    {
      promoCode,
    },
    {
      $inc: {
        usageCount: 1,
      },
      $push: {
        redemptions: {
          userId:
            input.user && Types.ObjectId.isValid(input.user.id)
              ? new Types.ObjectId(input.user.id)
              : null,
          email: input.user?.email || "",
          bookingId: Types.ObjectId.isValid(input.bookingId)
            ? new Types.ObjectId(input.bookingId)
            : null,
          discountUsd: input.discountUsd,
          redeemedAt: new Date(),
        },
      },
    }
  ).exec();
}

export async function getAdminPromoCodes(user: PublicUser | null): Promise<AdminPromoCodeDto[]> {
  assertAdminUser(user);

  const offers = await queryOffers(true);
  return offers.sort(sortOffers).map((offer) => buildAdminPromoCodeDto(offer));
}

export async function createAdminPromoCode(
  input: AdminPromoCodeInput,
  user: PublicUser | null
): Promise<AdminPromoCodeDto> {
  assertAdminUser(user);

  if (getDatabaseState() !== "connected") {
    throw new AppError("Database is required to manage promo codes", 503);
  }

  const record = buildOfferRecordFromInput(input);
  const existingCode = await OfferModel.findOne({ promoCode: record.promoCode }).exec();

  if (existingCode) {
    throw new AppError("Promo code already exists", 409);
  }

  const created = await OfferModel.create(record);
  return buildAdminPromoCodeDto(created);
}

export async function updateAdminPromoCode(
  offerId: string,
  input: AdminPromoCodeInput,
  user: PublicUser | null
): Promise<AdminPromoCodeDto> {
  assertAdminUser(user);

  if (getDatabaseState() !== "connected") {
    throw new AppError("Database is required to manage promo codes", 503);
  }

  if (!Types.ObjectId.isValid(offerId)) {
    throw new AppError("Promo id is invalid", 400);
  }

  const existing = await OfferModel.findById(offerId).exec();

  if (!existing) {
    throw new AppError("Promo code not found", 404);
  }

  const record = buildOfferRecordFromInput(input, existing);
  const duplicate = await OfferModel.findOne({
    _id: {
      $ne: existing._id,
    },
    promoCode: record.promoCode,
  }).exec();

  if (duplicate) {
    throw new AppError("Promo code already exists", 409);
  }

  existing.set(record);
  await existing.save();

  return buildAdminPromoCodeDto(existing);
}

export async function deleteAdminPromoCode(
  offerId: string,
  user: PublicUser | null
): Promise<{ id: string }> {
  assertAdminUser(user);

  if (getDatabaseState() !== "connected") {
    throw new AppError("Database is required to manage promo codes", 503);
  }

  if (!Types.ObjectId.isValid(offerId)) {
    throw new AppError("Promo id is invalid", 400);
  }

  const deleted = await OfferModel.findByIdAndDelete(offerId).exec();

  if (!deleted) {
    throw new AppError("Promo code not found", 404);
  }

  return {
    id: offerId,
  };
}
