import { HydratedDocument, Schema, Types, model } from "mongoose";

export const maintenanceTypes = ["inspection", "repair", "detailing", "tire_service", "software"] as const;
export const maintenanceStatuses = ["planned", "in_progress", "completed", "cancelled"] as const;

export type MaintenanceType = (typeof maintenanceTypes)[number];
export type MaintenanceStatus = (typeof maintenanceStatuses)[number];

export type MaintenanceRecord = {
  vehicleSlug: string;
  type: MaintenanceType;
  status: MaintenanceStatus;
  title: string;
  vendorName: string;
  odometerKm: number;
  scheduledStartDate: Date;
  scheduledEndDate: Date;
  completedAt: Date | null;
  estimatedCostUsd: number;
  actualCostUsd: number;
  notes: string;
  availabilityBlockId: Types.ObjectId | null;
  createdByUserId: Types.ObjectId | null;
};

const maintenanceRecordSchema = new Schema<MaintenanceRecord>(
  {
    vehicleSlug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    type: {
      type: String,
      enum: maintenanceTypes,
      default: "inspection",
    },
    status: {
      type: String,
      enum: maintenanceStatuses,
      default: "planned",
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    vendorName: {
      type: String,
      default: "",
      trim: true,
    },
    odometerKm: {
      type: Number,
      min: 0,
      default: 0,
    },
    scheduledStartDate: {
      type: Date,
      required: true,
    },
    scheduledEndDate: {
      type: Date,
      required: true,
    },
    completedAt: {
      type: Date,
      default: null,
    },
    estimatedCostUsd: {
      type: Number,
      min: 0,
      default: 0,
    },
    actualCostUsd: {
      type: Number,
      min: 0,
      default: 0,
    },
    notes: {
      type: String,
      default: "",
      trim: true,
    },
    availabilityBlockId: {
      type: Schema.Types.ObjectId,
      ref: "AvailabilityBlock",
      default: null,
    },
    createdByUserId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    collection: "maintenance_records",
    timestamps: true,
    versionKey: false,
  }
);

maintenanceRecordSchema.index({ vehicleSlug: 1, scheduledStartDate: 1 });
maintenanceRecordSchema.index({ status: 1, scheduledEndDate: 1 });

export type MaintenanceDocument = HydratedDocument<MaintenanceRecord>;

export const MaintenanceRecordModel = model<MaintenanceRecord>(
  "MaintenanceRecord",
  maintenanceRecordSchema
);
