import { Schema, model } from "mongoose";
import { localizedStringSchema } from "./vehicle.model.js";
export const offerDiscountTypes = ["percent", "fixed"];
export const offerApplyScopes = ["all", "vehicle", "service", "category"];
export const offerAudiences = [
    "public",
    "authenticated",
    "first_booking",
    "returning",
    "personal",
];
const offerSchema = new Schema({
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
    isPublished: {
        type: Boolean,
        default: true,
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
    badge: {
        type: localizedStringSchema,
        required: true,
    },
    promoCode: {
        type: String,
        default: "",
        trim: true,
        uppercase: true,
    },
    discountType: {
        type: String,
        enum: offerDiscountTypes,
        default: "percent",
    },
    discountValue: {
        type: Number,
        min: 0,
        default: 0,
    },
    applyScope: {
        type: String,
        enum: offerApplyScopes,
        default: "all",
    },
    audience: {
        type: String,
        enum: offerAudiences,
        default: "public",
    },
    vehicleSlugs: {
        type: [String],
        default: [],
    },
    serviceSlugs: {
        type: [String],
        default: [],
    },
    assignedUserIds: {
        type: [Schema.Types.ObjectId],
        ref: "User",
        default: [],
    },
    assignedEmails: {
        type: [String],
        default: [],
        set: (values) => values.map((value) => value.trim().toLowerCase()).filter(Boolean),
    },
    minRentalDays: {
        type: Number,
        min: 1,
        default: 1,
    },
    minSubtotalUsd: {
        type: Number,
        min: 0,
        default: 0,
    },
    maxTotalUses: {
        type: Number,
        min: 1,
        default: null,
    },
    maxUsesPerUser: {
        type: Number,
        min: 1,
        default: 1,
    },
    usageCount: {
        type: Number,
        min: 0,
        default: 0,
    },
    redemptions: {
        type: [
            new Schema({
                userId: {
                    type: Schema.Types.ObjectId,
                    ref: "User",
                    default: null,
                },
                email: {
                    type: String,
                    default: "",
                    trim: true,
                    lowercase: true,
                },
                bookingId: {
                    type: Schema.Types.ObjectId,
                    ref: "Booking",
                    default: null,
                },
                discountUsd: {
                    type: Number,
                    min: 0,
                    default: 0,
                },
                redeemedAt: {
                    type: Date,
                    default: Date.now,
                },
            }, {
                _id: false,
            }),
        ],
        default: [],
    },
    terms: {
        type: [localizedStringSchema],
        default: [],
    },
    startsAt: {
        type: Date,
        required: true,
    },
    endsAt: {
        type: Date,
        default: null,
    },
}, {
    collection: "offers",
    timestamps: true,
    versionKey: false,
});
offerSchema.index({ isPublished: 1, startsAt: 1, endsAt: 1 });
offerSchema.index({ promoCode: 1 }, { unique: true });
offerSchema.index({ audience: 1, isPublished: 1 });
offerSchema.index({ assignedEmails: 1 });
offerSchema.index({ sortOrder: 1 });
export const OfferModel = model("Offer", offerSchema);
