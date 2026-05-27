import { getDatabaseState } from "../config/db.js";
import { TestimonialModel } from "../models/testimonial.model.js";
function getLocalizedString(value, locale) {
    return value[locale] || value.en || value.ru;
}
function buildTestimonialDto(source, locale) {
    return {
        key: source.key,
        quote: getLocalizedString(source.quote, locale),
        author: source.author,
        role: getLocalizedString(source.role, locale),
        avatar: source.avatar,
        rating: source.rating,
    };
}
async function queryTestimonials() {
    if (getDatabaseState() !== "connected") {
        return [];
    }
    return TestimonialModel.find({
        isPublished: true,
    })
        .sort({
        sortOrder: 1,
        createdAt: -1,
    })
        .exec();
}
export async function getTestimonials(locale) {
    const testimonials = await queryTestimonials();
    return testimonials.map((item) => buildTestimonialDto(item, locale));
}
