import type { Locale } from "../i18n"
import type { Testimonial } from "../types/testimonial"
import { request } from "./request"

export function fetchTestimonials(locale: Locale, signal?: AbortSignal) {
  return request<Testimonial[]>("/api/testimonials", locale, signal)
}
