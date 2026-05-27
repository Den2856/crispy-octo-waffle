import { HydratedDocument, Schema, model } from "mongoose";
import { localizedStringSchema, type LocalizedString } from "./vehicle.model.js";

export const platformServiceCategories = [
  "rental",
  "chauffeur",
  "transfer",
  "event",
  "corporate",
] as const;

export type PlatformServiceCategory = (typeof platformServiceCategories)[number];

export type PlatformServiceRecord = {
  slug: string;
  category: PlatformServiceCategory;
  sortOrder: number;
  isPublished: boolean;
  isFeatured: boolean;
  title: LocalizedString;
  excerpt: LocalizedString;
  description: LocalizedString[];
  image: string;
  imageAlt: LocalizedString;
  iconKey: string;
  benefits: LocalizedString[];
  priceFromUsd: number;
  leadTimeHours: number;
  relatedVehicleSlugs: string[];
  ctaLabel: LocalizedString;
};

const platformServiceSchema = new Schema<PlatformServiceRecord>(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    category: {
      type: String,
      enum: platformServiceCategories,
      default: "rental",
    },
    sortOrder: {
      type: Number,
      default: 0,
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    title: {
      type: localizedStringSchema,
      required: true,
    },
    excerpt: {
      type: localizedStringSchema,
      required: true,
    },
    description: {
      type: [localizedStringSchema],
      default: [],
    },
    image: {
      type: String,
      required: true,
      trim: true,
    },
    imageAlt: {
      type: localizedStringSchema,
      required: true,
    },
    iconKey: {
      type: String,
      default: "sparkles",
      trim: true,
    },
    benefits: {
      type: [localizedStringSchema],
      default: [],
    },
    priceFromUsd: {
      type: Number,
      min: 0,
      default: 0,
    },
    leadTimeHours: {
      type: Number,
      min: 0,
      default: 2,
    },
    relatedVehicleSlugs: {
      type: [String],
      default: [],
    },
    ctaLabel: {
      type: localizedStringSchema,
      required: true,
    },
  },
  {
    collection: "services",
    timestamps: true,
    versionKey: false,
  }
);

platformServiceSchema.index({ isPublished: 1, sortOrder: 1 });
platformServiceSchema.index({ category: 1, sortOrder: 1 });
platformServiceSchema.index({ isFeatured: 1, sortOrder: 1 });

export type PlatformServiceDocument = HydratedDocument<PlatformServiceRecord>;

export const PlatformServiceModel = model<PlatformServiceRecord>(
  "PlatformService",
  platformServiceSchema
);
