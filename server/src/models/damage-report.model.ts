import { HydratedDocument, Schema, Types, model } from "mongoose";

export const damageSeverities = ["minor", "moderate", "major"] as const;
export const damageStatuses = ["open", "estimated", "in_repair", "resolved", "waived"] as const;

export type DamageSeverity = (typeof damageSeverities)[number];
export type DamageStatus = (typeof damageStatuses)[number];

export type DamageReportRecord = {
  bookingId: Types.ObjectId | null;
  vehicleSlug: string;
  severity: DamageSeverity;
  status: DamageStatus;
  description: string;
  photoUrls: string[];
  repairEstimateUsd: number;
  chargeToCustomerUsd: number;
  reportedAt: Date;
  resolvedAt: Date | null;
  createdByUserId: Types.ObjectId | null;
};

const damageReportSchema = new Schema<DamageReportRecord>(
  {
    bookingId: {
      type: Schema.Types.ObjectId,
      ref: "Booking",
      default: null,
    },
    vehicleSlug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    severity: {
      type: String,
      enum: damageSeverities,
      default: "minor",
    },
    status: {
      type: String,
      enum: damageStatuses,
      default: "open",
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    photoUrls: {
      type: [String],
      default: [],
    },
    repairEstimateUsd: {
      type: Number,
      min: 0,
      default: 0,
    },
    chargeToCustomerUsd: {
      type: Number,
      min: 0,
      default: 0,
    },
    reportedAt: {
      type: Date,
      default: () => new Date(),
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
    createdByUserId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    collection: "damage_reports",
    timestamps: true,
    versionKey: false,
  }
);

damageReportSchema.index({ vehicleSlug: 1, reportedAt: -1 });
damageReportSchema.index({ bookingId: 1 });
damageReportSchema.index({ status: 1, reportedAt: -1 });

export type DamageReportDocument = HydratedDocument<DamageReportRecord>;

export const DamageReportModel = model<DamageReportRecord>("DamageReport", damageReportSchema);
