import { HydratedDocument, Schema, model } from "mongoose";
import { localizedStringSchema, type LocalizedString } from "./vehicle.model.js";

export type TestimonialRecord = {
  key: string;
  sortOrder: number;
  isPublished: boolean;
  quote: LocalizedString;
  author: string;
  role: LocalizedString;
  avatar: string;
  rating: number;
};

const testimonialSchema = new Schema<TestimonialRecord>(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    sortOrder: {
      type: Number,
      default: 0,
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
    quote: {
      type: localizedStringSchema,
      required: true,
    },
    author: {
      type: String,
      required: true,
      trim: true,
    },
    role: {
      type: localizedStringSchema,
      required: true,
    },
    avatar: {
      type: String,
      required: true,
      trim: true,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

testimonialSchema.index({ isPublished: 1, sortOrder: 1 });

export type TestimonialDocument = HydratedDocument<TestimonialRecord>;

export const TestimonialModel = model<TestimonialRecord>("Testimonial", testimonialSchema);
