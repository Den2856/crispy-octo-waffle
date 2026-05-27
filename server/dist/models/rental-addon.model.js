import { Schema, model } from "mongoose";
import { localizedStringSchema } from "./vehicle.model.js";
export const rentalAddonCategories = ["service", "insurance", "comfort", "mobility"];
const rentalAddonSchema = new Schema({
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
}, {
    collection: "rental_addons",
    timestamps: true,
    versionKey: false,
});
rentalAddonSchema.index({ isActive: 1, isPublic: 1, sortOrder: 1 });
rentalAddonSchema.index({ category: 1, sortOrder: 1 });
export const RentalAddonModel = model("RentalAddon", rentalAddonSchema);
