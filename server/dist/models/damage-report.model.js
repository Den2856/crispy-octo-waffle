import { Schema, model } from "mongoose";
export const damageSeverities = ["minor", "moderate", "major"];
export const damageStatuses = ["open", "estimated", "in_repair", "resolved", "waived"];
const damageReportSchema = new Schema({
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
}, {
    collection: "damage_reports",
    timestamps: true,
    versionKey: false,
});
damageReportSchema.index({ vehicleSlug: 1, reportedAt: -1 });
damageReportSchema.index({ bookingId: 1 });
damageReportSchema.index({ status: 1, reportedAt: -1 });
export const DamageReportModel = model("DamageReport", damageReportSchema);
