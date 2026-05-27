import { HydratedDocument, Schema, Types, model } from "mongoose";
import { localizedStringSchema, type LocalizedString } from "./vehicle.model.js";

export const offerDiscountTypes = ["percent", "fixed"] as const;
export const offerApplyScopes = ["all", "vehicle", "service", "category"] as const;
export const offerAudiences = [
  "public",
  "authenticated",
  "first_booking",
  "returning",
  "personal",
] as const;

export type OfferDiscountType = (typeof offerDiscountTypes)[number];
export type OfferApplyScope = (typeof offerApplyScopes)[number];
export type OfferAudience = (typeof offerAudiences)[number];

export type OfferRedemption = {
  userId: Types.ObjectId | null;
  email: string;
  bookingId: Types.ObjectId | null;
  discountUsd: number;
  redeemedAt: Date;
};

export type OfferRecord = {
  slug: string;
  sortOrder: number;
  isPublished: boolean;
  title: LocalizedString;
  excerpt: LocalizedString;
  description: LocalizedString[];
  image: string;
  imageAlt: LocalizedString;
  badge: LocalizedString;
  promoCode: string;
  discountType: OfferDiscountType;
  discountValue: number;
  applyScope: OfferApplyScope;
  audience: OfferAudience;
  vehicleSlugs: string[];
  serviceSlugs: string[];
  assignedUserIds: Types.ObjectId[];
  assignedEmails: string[];
  minRentalDays: number;
  minSubtotalUsd: number;
  maxTotalUses: number | null;
  maxUsesPerUser: number;
  usageCount: number;
  redemptions: OfferRedemption[];
  terms: LocalizedString[];
  startsAt: Date;
  endsAt: Date | null;
};

const offerSchema = new Schema<OfferRecord>(
  {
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
      set: (values: string[]) => values.map((value) => value.trim().toLowerCase()).filter(Boolean),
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
        new Schema<OfferRedemption>(
          {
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
          },
          {
            _id: false,
          }
        ),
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
  },
  {
    collection: "offers",
    timestamps: true,
    versionKey: false,
  }
);

offerSchema.index({ isPublished: 1, startsAt: 1, endsAt: 1 });
offerSchema.index({ promoCode: 1 }, { unique: true });
offerSchema.index({ audience: 1, isPublished: 1 });
offerSchema.index({ assignedEmails: 1 });
offerSchema.index({ sortOrder: 1 });

export type OfferDocument = HydratedDocument<OfferRecord>;

export const OfferModel = model<OfferRecord>("Offer", offerSchema);
