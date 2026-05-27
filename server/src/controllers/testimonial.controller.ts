import type { NextFunction, Request, Response } from "express";
import { getTestimonials } from "../services/testimonial.service.js";
import { resolveLocale } from "../types/locale.js";

export async function getTestimonialsController(
  request: Request,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const locale = resolveLocale(request.query.locale);
    const testimonials = await getTestimonials(locale);

    response.status(200).json({
      success: true,
      data: testimonials,
    });
  } catch (error) {
    next(error);
  }
}
