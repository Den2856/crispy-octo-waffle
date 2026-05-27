import { Schema, model } from "mongoose";
export const availabilityBlockReasons = [
    "maintenance",
    "cleaning",
    "manual_hold",
    "damage",
    "private_event",
];
export const availabilityBlockStatuses = ["scheduled", "active", "resolved", "cancelled"];
const availabilityBlockSchema = new Schema({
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
}, {
    collection: "availability_blocks",
    timestamps: true,
    versionKey: false,
});
availabilityBlockSchema.index({ vehicleSlug: 1, startDate: 1, endDate: 1 });
availabilityBlockSchema.index({ status: 1, endDate: 1 });
availabilityBlockSchema.index({ sourceType: 1, sourceId: 1 });
export const AvailabilityBlockModel = model("AvailabilityBlock", availabilityBlockSchema);
