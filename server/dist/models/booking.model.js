import { Schema, model } from "mongoose";
import { loyaltyTiers } from "../utils/loyalty.js";
export const bookingStatuses = [
    "pending",
    "confirmed",
    "prepared",
    "active",
    "completed",
    "cancelled",
];
const bookingSchema = new Schema({
    userId: {
        type: Schema.Types.ObjectId,
        ref: "User",
        default: null,
    },
    fullName: {
        type: String,
        required: true,
        trim: true,
    },
    email: {
        type: String,
        default: "",
        trim: true,
        lowercase: true,
    },
    vehicleSlug: {
        type: String,
        required: true,
        trim: true,
        lowercase: true,
    },
    vehicleName: {
        type: String,
        required: true,
        trim: true,
    },
    pickupLocationSlug: {
        type: String,
        default: "",
        trim: true,
        lowercase: true,
    },
    pickupLocationName: {
        type: String,
        default: "",
        trim: true,
    },
    dropoffLocationSlug: {
        type: String,
        default: "",
        trim: true,
        lowercase: true,
    },
    dropoffLocationName: {
        type: String,
        default: "",
        trim: true,
    },
    pickupDate: {
        type: Date,
        required: true,
    },
    dropoffDate: {
        type: Date,
        required: true,
    },
    rentalDays: {
        type: Number,
        required: true,
        min: 1,
        default: 1,
    },
    baseDailyRateUsd: {
        type: Number,
        required: true,
        min: 0,
        default: 0,
    },
    dailyRateUsd: {
        type: Number,
        required: true,
        min: 0,
        default: 0,
    },
    discountRateApplied: {
        type: Number,
        required: true,
        min: 0,
        default: 0,
    },
    loyaltyTierApplied: {
        type: String,
        enum: loyaltyTiers,
        default: "none",
    },
    deliveryFeeUsd: {
        type: Number,
        required: true,
        min: 0,
        default: 0,
    },
    addonsTotalUsd: {
        type: Number,
        required: true,
        min: 0,
        default: 0,
    },
    addonSelections: {
        type: [
            new Schema({
                addonCode: {
                    type: String,
                    required: true,
                    trim: true,
                    lowercase: true,
                },
                addonName: {
                    type: String,
                    required: true,
                    trim: true,
                },
                quantity: {
                    type: Number,
                    required: true,
                    min: 1,
                    default: 1,
                },
                unit: {
                    type: String,
                    enum: ["hour", "day", "fixed"],
                    required: true,
                },
                amountUsd: {
                    type: Number,
                    required: true,
                    min: 0,
                    default: 0,
                },
                lineTotalUsd: {
                    type: Number,
                    required: true,
                    min: 0,
                    default: 0,
                },
            }, {
                _id: false,
            }),
        ],
        default: [],
    },
    promoId: {
        type: Schema.Types.ObjectId,
        ref: "Offer",
        default: null,
    },
    promoCode: {
        type: String,
        default: "",
        trim: true,
        uppercase: true,
    },
    promoTitle: {
        type: String,
        default: "",
        trim: true,
    },
    promoDiscountUsd: {
        type: Number,
        min: 0,
        default: 0,
    },
    totalAmountUsd: {
        type: Number,
        required: true,
        min: 0,
        default: 0,
    },
    locale: {
        type: String,
        enum: ["ru", "en"],
        default: "ru",
    },
    status: {
        type: String,
        enum: bookingStatuses,
        default: "pending",
    },
}, {
    timestamps: true,
    versionKey: false,
});
bookingSchema.index({ createdAt: -1 });
bookingSchema.index({ vehicleSlug: 1, pickupDate: 1 });
export const BookingModel = model("Booking", bookingSchema);
