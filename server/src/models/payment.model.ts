import { HydratedDocument, Schema, Types, model } from "mongoose";
import type { BillingCurrency } from "./app-settings.model.js";

export const paymentProviders = ["manual", "mock", "bank_transfer", "cash", "card"] as const;
export const paymentStatuses = ["pending", "authorized", "paid", "failed", "refunded", "cancelled"] as const;
export const paymentTypes = ["rental", "deposit", "refund", "damage_charge"] as const;

export type PaymentProvider = (typeof paymentProviders)[number];
export type PaymentStatus = (typeof paymentStatuses)[number];
export type PaymentType = (typeof paymentTypes)[number];

export type PaymentRecord = {
  bookingId: Types.ObjectId;
  userId: Types.ObjectId | null;
  provider: PaymentProvider;
  status: PaymentStatus;
  type: PaymentType;
  amountUsd: number;
  currency: BillingCurrency;
  reference: string;
  notes: string;
  paidAt: Date | null;
};

const paymentSchema = new Schema<PaymentRecord>(
  {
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
  },
  {
    collection: "payments",
    timestamps: true,
    versionKey: false,
  }
);

paymentSchema.index({ bookingId: 1, createdAt: -1 });
paymentSchema.index({ userId: 1, createdAt: -1 });
paymentSchema.index({ status: 1, createdAt: -1 });

export type PaymentDocument = HydratedDocument<PaymentRecord>;

export const PaymentModel = model<PaymentRecord>("Payment", paymentSchema);
