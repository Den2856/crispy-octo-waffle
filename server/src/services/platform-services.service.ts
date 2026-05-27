import { getDatabaseState } from "../config/db.js";
import {
  PlatformServiceModel,
  platformServiceCategories,
  type PlatformServiceCategory,
  type PlatformServiceDocument,
  type PlatformServiceRecord,
} from "../models/platform-service.model.js";
import type { LocalizedString } from "../models/vehicle.model.js";
import type { Locale } from "../types/locale.js";

type PlatformServiceSource = PlatformServiceDocument | PlatformServiceRecord;

export type PlatformServiceListFilters = {
  category?: PlatformServiceCategory;
  featuredOnly?: boolean;
};

export type PlatformServicePreviewDto = {
  slug: string;
  category: PlatformServiceCategory;
  title: string;
  excerpt: string;
  image: string;
  imageAlt: string;
  iconKey: string;
  benefits: string[];
  priceFromUsd: number;
  leadTimeHours: number;
  isFeatured: boolean;
};

export type PlatformServiceDto = PlatformServicePreviewDto & {
  description: string[];
  relatedVehicleSlugs: string[];
  ctaLabel: string;
  relatedServices: PlatformServicePreviewDto[];
};

export function isPlatformServiceCategory(value: string): value is PlatformServiceCategory {
  return platformServiceCategories.includes(value as PlatformServiceCategory);
}

function getLocalizedString(value: LocalizedString, locale: Locale): string {
  return value[locale] || value.en || value.ru;
}

function buildPlatformServicePreviewDto(
  source: PlatformServiceSource,
  locale: Locale
): PlatformServicePreviewDto {
  return {
    slug: source.slug,
    category: source.category,
    title: getLocalizedString(source.title, locale),
    excerpt: getLocalizedString(source.excerpt, locale),
    image: source.image,
    imageAlt: getLocalizedString(source.imageAlt, locale),
    iconKey: source.iconKey,
    benefits: source.benefits.map((benefit) => getLocalizedString(benefit, locale)),
    priceFromUsd: source.priceFromUsd,
    leadTimeHours: source.leadTimeHours,
    isFeatured: source.isFeatured,
  };
}

function buildPlatformServiceDto(
  source: PlatformServiceSource,
  locale: Locale,
  relatedServices: PlatformServicePreviewDto[]
): PlatformServiceDto {
  return {
    ...buildPlatformServicePreviewDto(source, locale),
    description: source.description.map((paragraph) => getLocalizedString(paragraph, locale)),
    relatedVehicleSlugs: source.relatedVehicleSlugs,
    ctaLabel: getLocalizedString(source.ctaLabel, locale),
    relatedServices,
  };
}

function sortServices(left: PlatformServiceSource, right: PlatformServiceSource): number {
  if (left.sortOrder !== right.sortOrder) {
    return left.sortOrder - right.sortOrder;
  }

  return left.slug.localeCompare(right.slug);
}

function matchesFilters(
  source: PlatformServiceSource,
  filters: PlatformServiceListFilters
): boolean {
  if (!source.isPublished) {
    return false;
  }

  if (filters.category && source.category !== filters.category) {
    return false;
  }

  if (filters.featuredOnly && !source.isFeatured) {
    return false;
  }

  return true;
}

async function queryPlatformServices(): Promise<PlatformServiceSource[]> {
  if (getDatabaseState() !== "connected") {
    return [];
  }

  return PlatformServiceModel.find({
    isPublished: true,
  })
    .sort({
      sortOrder: 1,
      createdAt: -1,
    })
    .exec();
}

function getRelatedServices(
  source: PlatformServiceSource,
  services: PlatformServiceSource[],
  locale: Locale,
  limit = 3
): PlatformServicePreviewDto[] {
  return services
    .filter((service) => service.slug !== source.slug && service.isPublished)
    .map((service) => ({
      service,
      score:
        (service.category === source.category ? 10 : 0) +
        service.relatedVehicleSlugs.filter((slug) => source.relatedVehicleSlugs.includes(slug)).length * 3 +
        (service.isFeatured ? 1 : 0),
    }))
    .sort((left, right) => {
      if (right.score !== left.score) {
        return right.score - left.score;
      }

      return sortServices(left.service, right.service);
    })
    .slice(0, limit)
    .map(({ service }) => buildPlatformServicePreviewDto(service, locale));
}

export async function getPlatformServices(
  locale: Locale,
  filters: PlatformServiceListFilters = {}
): Promise<PlatformServicePreviewDto[]> {
  const services = await queryPlatformServices();

  return services
    .filter((service) => matchesFilters(service, filters))
    .sort(sortServices)
    .map((service) => buildPlatformServicePreviewDto(service, locale));
}

export async function getPlatformServiceBySlug(
  slug: string,
  locale: Locale
): Promise<PlatformServiceDto | null> {
  const normalizedSlug = slug.trim().toLowerCase();

  if (!normalizedSlug) {
    return null;
  }

  const services = await queryPlatformServices();
  const service = services.find((item) => item.slug === normalizedSlug && item.isPublished) || null;

  if (!service) {
    return null;
  }

  return buildPlatformServiceDto(
    service,
    locale,
    getRelatedServices(service, services, locale)
  );
}
