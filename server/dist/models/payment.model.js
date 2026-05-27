import { Schema, model } from "mongoose";
export const paymentProviders = ["manual", "mock", "bank_transfer", "cash", "card"];
export const paymentStatuses = ["pending", "authorized", "paid", "failed", "refunded", "cancelled"];
export const paymentTypes = ["rental", "deposit", "refund", "damage_charge"];
const paymentSchema = new Schema({
    bookingId: {
        type: Schema.Types.ObjectId,
        ref: "Booking",
        required: true,
    },
    userId: {
        type: Schema.Types.ObjectId,
        ref: "User",
        default: null,
    },
    provider: {
        type: String,
        enum: paymentProviders,
        default: "manual",
    },
    status: {
        type: String,
        enum: paymentStatuses,
        default: "pending",
    },
    type: {
        type: String,
        enum: paymentTypes,
        default: "rental",
    },
    amountUsd: {
        type: Number,
        min: 0,
        required: true,
    },
    currency: {
        type: String,
        enum: ["USD", "RUB"],
        default: "USD",
    },
    reference: {
        type: String,
        required: true,
        unique: true,
        trim: true,
    },
    notes: {
        type: String,
        default: "",
        trim: true,
    },
    paidAt: {
        type: Date,
        default: null,
    },
}, {
    collection: "payments",
    timestamps: true,
    versionKey: false,
});
paymentSchema.index({ bookingId: 1, createdAt: -1 });
paymentSchema.index({ userId: 1, createdAt: -1 });
paymentSchema.index({ status: 1, createdAt: -1 });
export const PaymentModel = model("Payment", paymentSchema);
