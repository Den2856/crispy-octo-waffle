import { testimonialSeeds } from "../data/testimonials.seed.js";
import { TestimonialModel } from "../models/testimonial.model.js";
export async function ensureTestimonialSeed() {
    for (const testimonial of testimonialSeeds) {
        await TestimonialModel.updateOne({ key: testimonial.key }, { $setOnInsert: testimonial }, { upsert: true }).exec();
    }
}
