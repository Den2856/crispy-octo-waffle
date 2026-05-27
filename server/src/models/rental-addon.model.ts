import { HydratedDocument, Schema, model } from "mongoose";
import { localizedStringSchema, type LocalizedString } from "./vehicle.model.js";
import type { RentalRateUnit } from "../utils/pricing.js";

export const rentalAddonCategories = ["service", "insurance", "comfort", "mobility"] as const;

export type RentalAddonCategory = (typeof rentalAddonCategories)[number];

export type RentalAddonRecord = {
  code: string;
  name: LocalizedString;
  description: LocalizedString;
  category: RentalAddonCategory;
  amountUsd: number;
  unit: RentalRateUnit;
  minQuantity: number;
  maxQuantity: number;
  isActive: boolean;
  isPublic: boolean;
  sortOrder: number;
};

const rentalAddonSchema = new Schema<RentalAddonRecord>(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    name: {
      type: localizedStringSchema,
      required: true,
    },
    description: {
      type: localizedStringSchema,
      required: true,
    },
    category: {
      type: String,
      enum: rentalAddonCategories,
      default: "service",
    },
    amountUsd: {
      type: Number,
      min: 0,
      default: 0,
    },
    unit: {
      type: String,
      enum: ["hour", "day", "fixed"],
      default: "fixed",
    },
    minQuantity: {
      type: Number,
      min: 0,
      default: 0,
    },
    maxQuantity: {
      type: Number,
      min: 1,
      default: 1,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    isPublic: {
      type: Boolean,
      default: true,
    },
    sortOrder: {
      type: Number,
      default: 0,
    },
  },
  {
    collection: "rental_addons",
    timestamps: true,
    versionKey: false,
  }
);

rentalAddonSchema.index({ isActive: 1, isPublic: 1, sortOrder: 1 });
rentalAddonSchema.index({ category: 1, sortOrder: 1 });

export type RentalAddonDocument = HydratedDocument<RentalAddonRecord>;

export const RentalAddonModel = model<RentalAddonRecord>("RentalAddon", rentalAddonSchema);
