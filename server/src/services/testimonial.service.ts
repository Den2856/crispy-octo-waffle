import { getDatabaseState } from "../config/db.js";
import { TestimonialModel, type TestimonialDocument, type TestimonialRecord } from "../models/testimonial.model.js";
import type { LocalizedString } from "../models/vehicle.model.js";
import type { Locale } from "../types/locale.js";

type TestimonialSource = TestimonialDocument | TestimonialRecord;

export type TestimonialDto = {
  key: string;
  quote: string;
  author: string;
  role: string;
  avatar: string;
  rating: number;
};

function getLocalizedString(value: LocalizedString, locale: Locale): string {
  return value[locale] || value.en || value.ru;
}

function buildTestimonialDto(source: TestimonialSource, locale: Locale): TestimonialDto {
  return {
    key: source.key,
    quote: getLocalizedString(source.quote, locale),
    author: source.author,
    role: getLocalizedString(source.role, locale),
    avatar: source.avatar,
    rating: source.rating,
  };
}

async function queryTestimonials(): Promise<TestimonialSource[]> {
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

export async function getTestimonials(locale: Locale): Promise<TestimonialDto[]> {
  const testimonials = await queryTestimonials();
  return testimonials.map((item) => buildTestimonialDto(item, locale));
}
