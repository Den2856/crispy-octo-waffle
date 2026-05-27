import { HydratedDocument, Schema, model } from "mongoose";
import type { RentalRateUnit } from "../utils/pricing.js";

export type RateUnit = RentalRateUnit;

export type LocalizedString = {
  ru: string;
  en: string;
};

export type VehicleImage = {
  src: string;
};

export type VehicleRate = {
  key: string;
  label: LocalizedString;
  amount: number;
  unit: RateUnit;
};

export type VehicleRecord = {
  slug: string;
  sortOrder: number;
  isFeatured: boolean;
  isPublished: boolean;
  name: LocalizedString;
  brand?: LocalizedString;
  carType?: LocalizedString;
  engineType?: LocalizedString;
  drivetrain?: LocalizedString;
  transmission?: LocalizedString;
  detailTitle: LocalizedString;
  description: LocalizedString;
  cardImage: VehicleImage;
  gallery: VehicleImage[];
  topSpeedKph: number;
  zeroToHundredSeconds: number;
  horsepower: number;
  trunkVolumeLiters: number;
  securityDepositUsd: number;
  rates: VehicleRate[];
};

export const localizedStringSchema = new Schema<LocalizedString>(
  {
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
  },
  {
    _id: false,
  }
);

const vehicleImageSchema = new Schema<VehicleImage>(
  {
    src: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    _id: false,
  }
);

const vehicleRateSchema = new Schema<VehicleRate>(
  {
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
  },
  {
    _id: false,
  }
);

const vehicleSchema = new Schema<VehicleRecord>(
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
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

vehicleSchema.index({ isPublished: 1, sortOrder: 1 });
vehicleSchema.index({ isFeatured: 1, sortOrder: 1 });

export type VehicleDocument = HydratedDocument<VehicleRecord>;

export const VehicleModel = model<VehicleRecord>("Vehicle", vehicleSchema);
