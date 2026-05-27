import { HydratedDocument, Schema, Types, model } from "mongoose";

export const availabilityBlockReasons = [
  "maintenance",
  "cleaning",
  "manual_hold",
  "damage",
  "private_event",
] as const;

export const availabilityBlockStatuses = ["scheduled", "active", "resolved", "cancelled"] as const;

export type AvailabilityBlockReason = (typeof availabilityBlockReasons)[number];
export type AvailabilityBlockStatus = (typeof availabilityBlockStatuses)[number];

export type AvailabilityBlockRecord = {
  vehicleSlug: string;
  reason: AvailabilityBlockReason;
  status: AvailabilityBlockStatus;
  title: string;
  startDate: Date;
  endDate: Date;
  notes: string;
  sourceType: "manual" | "maintenance" | "damage";
  sourceId: Types.ObjectId | null;
  createdByUserId: Types.ObjectId | null;
};

const availabilityBlockSchema = new Schema<AvailabilityBlockRecord>(
  {
    vehicleSlug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    reason: {
      type: String,
      enum: availabilityBlockReasons,
      required: true,
    },
    status: {
      type: String,
      enum: availabilityBlockStatuses,
      default: "scheduled",
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      required: true,
    },
    notes: {
      type: String,
      default: "",
      trim: true,
    },
    sourceType: {
      type: String,
      enum: ["manual", "maintenance", "damage"],
      default: "manual",
    },
    sourceId: {
      type: Schema.Types.ObjectId,
      default: null,
    },
    createdByUserId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    collection: "availability_blocks",
    timestamps: true,
    versionKey: false,
  }
);

availabilityBlockSchema.index({ vehicleSlug: 1, startDate: 1, endDate: 1 });
availabilityBlockSchema.index({ status: 1, endDate: 1 });
availabilityBlockSchema.index({ sourceType: 1, sourceId: 1 });

export type AvailabilityBlockDocument = HydratedDocument<AvailabilityBlockRecord>;

export const AvailabilityBlockModel = model<AvailabilityBlockRecord>(
  "AvailabilityBlock",
  availabilityBlockSchema
);
