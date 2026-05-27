import { Schema, model } from "mongoose";
export const paymentCardProviders = [
    "mock_tokenized",
    "yookassa",
    "cloudpayments",
    "sber",
    "tbank",
];
export const paymentCardBrands = ["visa", "mastercard", "mir", "amex", "unknown"];
export const paymentCardStatuses = ["active", "disabled"];
const paymentCardSchema = new Schema({
    userId: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
        index: true,
    },
    provider: {
        type: String,
        enum: paymentCardProviders,
        default: "mock_tokenized",
        required: true,
    },
    providerCardToken: {
        type: String,
        required: true,
        select: false,
    },
    tokenFingerprint: {
        type: String,
        required: true,
        select: false,
    },
    brand: {
        type: String,
        enum: paymentCardBrands,
        default: "unknown",
        required: true,
    },
    last4: {
        type: String,
        required: true,
        match: /^\d{4}$/,
    },
    holderName: {
        type: String,
        required: true,
        trim: true,
        maxlength: 80,
    },
    expiryMonth: {
        type: Number,
        required: true,
        min: 1,
        max: 12,
    },
    expiryYear: {
        type: Number,
        required: true,
        min: 2024,
        max: 2100,
    },
    isDefault: {
        type: Boolean,
        default: false,
    },
    status: {
        type: String,
        enum: paymentCardStatuses,
        default: "active",
        required: true,
    },
    consentAcceptedAt: {
        type: Date,
        required: true,
    },
    privacyPolicyVersion: {
        type: String,
        default: "2026-05-10",
        required: true,
    },
    addedIpHash: {
        type: String,
        default: "",
        select: false,
    },
    userAgent: {
        type: String,
        default: "",
        maxlength: 240,
    },
}, {
    timestamps: true,
    versionKey: false,
    collection: "payment_cards",
});
paymentCardSchema.index({ userId: 1, createdAt: -1 });
paymentCardSchema.index({ userId: 1, isDefault: 1 });
paymentCardSchema.index({ userId: 1, tokenFingerprint: 1 }, { unique: true });
export const PaymentCardModel = model("PaymentCard", paymentCardSchema);
