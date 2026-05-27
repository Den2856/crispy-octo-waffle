import { Schema, model } from "mongoose";
export const localizedStringSchema = new Schema({
    ru: {
        type: String,
        required: true,
        trim: true,
    },
    en: {
        type: String,
        required: true,
        trim: true,
    },
}, {
    _id: false,
});
const vehicleImageSchema = new Schema({
    src: {
        type: String,
        required: true,
        trim: true,
    },
}, {
    _id: false,
});
const vehicleRateSchema = new Schema({
    key: {
        type: String,
        required: true,
        trim: true,
    },
    label: {
        type: localizedStringSchema,
        required: true,
    },
    amount: {
        type: Number,
        required: true,
        min: 0,
    },
    unit: {
        type: String,
        enum: ["hour", "day", "fixed"],
        required: true,
    },
}, {
    _id: false,
});
const vehicleSchema = new Schema({
    slug: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true,
    },
    sortOrder: {
        type: Number,
        default: 0,
    },
    isFeatured: {
        type: Boolean,
        default: true,
    },
    isPublished: {
        type: Boolean,
        default: true,
    },
    name: {
        type: localizedStringSchema,
        required: true,
    },
    brand: {
        type: localizedStringSchema,
        required: false,
    },
    carType: {
        type: localizedStringSchema,
        required: false,
    },
    engineType: {
        type: localizedStringSchema,
        required: false,
    },
    drivetrain: {
        type: localizedStringSchema,
        required: false,
    },
    transmission: {
        type: localizedStringSchema,
        required: false,
    },
    detailTitle: {
        type: localizedStringSchema,
        required: true,
    },
    description: {
        type: localizedStringSchema,
        required: true,
    },
    cardImage: {
        type: vehicleImageSchema,
        required: true,
    },
    gallery: {
        type: [vehicleImageSchema],
        default: [],
    },
    topSpeedKph: {
        type: Number,
        required: true,
        min: 0,
    },
    zeroToHundredSeconds: {
        type: Number,
        required: true,
        min: 0,
    },
    horsepower: {
        type: Number,
        required: true,
        min: 0,
    },
    trunkVolumeLiters: {
        type: Number,
        min: 0,
        default: 0,
    },
    securityDepositUsd: {
        type: Number,
        min: 0,
        default: 0,
    },
    rates: {
        type: [vehicleRateSchema],
        default: [],
    },
}, {
    timestamps: true,
    versionKey: false,
});
vehicleSchema.index({ isPublished: 1, sortOrder: 1 });
vehicleSchema.index({ isFeatured: 1, sortOrder: 1 });
export const VehicleModel = model("Vehicle", vehicleSchema);
