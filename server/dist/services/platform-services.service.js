import { getDatabaseState } from "../config/db.js";
import { PlatformServiceModel, platformServiceCategories, } from "../models/platform-service.model.js";
export function isPlatformServiceCategory(value) {
    return platformServiceCategories.includes(value);
}
function getLocalizedString(value, locale) {
    return value[locale] || value.en || value.ru;
}
function buildPlatformServicePreviewDto(source, locale) {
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
function buildPlatformServiceDto(source, locale, relatedServices) {
    return {
        ...buildPlatformServicePreviewDto(source, locale),
        description: source.description.map((paragraph) => getLocalizedString(paragraph, locale)),
        relatedVehicleSlugs: source.relatedVehicleSlugs,
        ctaLabel: getLocalizedString(source.ctaLabel, locale),
        relatedServices,
    };
}
function sortServices(left, right) {
    if (left.sortOrder !== right.sortOrder) {
        return left.sortOrder - right.sortOrder;
    }
    return left.slug.localeCompare(right.slug);
}
function matchesFilters(source, filters) {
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
async function queryPlatformServices() {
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
function getRelatedServices(source, services, locale, limit = 3) {
    return services
        .filter((service) => service.slug !== source.slug && service.isPublished)
        .map((service) => ({
        service,
        score: (service.category === source.category ? 10 : 0) +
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
export async function getPlatformServices(locale, filters = {}) {
    const services = await queryPlatformServices();
    return services
        .filter((service) => matchesFilters(service, filters))
        .sort(sortServices)
        .map((service) => buildPlatformServicePreviewDto(service, locale));
}
export async function getPlatformServiceBySlug(slug, locale) {
    const normalizedSlug = slug.trim().toLowerCase();
    if (!normalizedSlug) {
        return null;
    }
    const services = await queryPlatformServices();
    const service = services.find((item) => item.slug === normalizedSlug && item.isPublished) || null;
    if (!service) {
        return null;
    }
    return buildPlatformServiceDto(service, locale, getRelatedServices(service, services, locale));
}
