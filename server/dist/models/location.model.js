import { Schema, model } from "mongoose";
import { localizedStringSchema } from "./vehicle.model.js";
export const locationKinds = ["office", "airport", "hotel", "delivery_zone"];
const locationSchema = new Schema({
    slug: {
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
    address: {
        type: localizedStringSchema,
        required: true,
    },
    city: {
        type: String,
        required: true,
        trim: true,
    },
    country: {
        type: String,
        required: true,
        trim: true,
        default: "RU",
    },
    kind: {
        type: String,
        enum: locationKinds,
        default: "delivery_zone",
    },
    deliveryFeeUsd: {
        type: Number,
        min: 0,
        default: 0,
    },
    leadTimeMinutes: {
        type: Number,
        min: 0,
        default: 60,
    },
    isActive: {
        type: Boolean,
        default: true,
    },
    sortOrder: {
        type: Number,
        default: 0,
    },
}, {
    collection: "locations",
    timestamps: true,
    versionKey: false,
});
locationSchema.index({ isActive: 1, sortOrder: 1 });
locationSchema.index({ kind: 1, sortOrder: 1 });
export const LocationModel = model("Location", locationSchema);
