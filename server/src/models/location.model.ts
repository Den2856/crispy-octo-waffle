import { HydratedDocument, Schema, model } from "mongoose";
import { localizedStringSchema, type LocalizedString } from "./vehicle.model.js";

export const locationKinds = ["office", "airport", "hotel", "delivery_zone"] as const;

export type LocationKind = (typeof locationKinds)[number];

export type LocationRecord = {
  slug: string;
  name: LocalizedString;
  address: LocalizedString;
  city: string;
  country: string;
  kind: LocationKind;
  deliveryFeeUsd: number;
  leadTimeMinutes: number;
  isActive: boolean;
  sortOrder: number;
};

const locationSchema = new Schema<LocationRecord>(
  {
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
  },
  {
    collection: "locations",
    timestamps: true,
    versionKey: false,
  }
);

locationSchema.index({ isActive: 1, sortOrder: 1 });
locationSchema.index({ kind: 1, sortOrder: 1 });

export type LocationDocument = HydratedDocument<LocationRecord>;

export const LocationModel = model<LocationRecord>("Location", locationSchema);
