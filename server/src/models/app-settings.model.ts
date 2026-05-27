import { HydratedDocument, Schema, model } from "mongoose";

export const billingCurrencies = ["USD", "RUB"] as const;

export type BillingCurrency = (typeof billingCurrencies)[number];

export type AppSettingsRecord = {
  key: "global";
  billingCurrency: BillingCurrency;
  rubExchangeRate: number;
  updatedAt: Date;
  createdAt: Date;
};

const appSettingsSchema = new Schema<AppSettingsRecord>(
  {
    key: {
      type: String,
      enum: ["global"],
      required: true,
      unique: true,
      default: "global",
    },
    billingCurrency: {
      type: String,
      enum: billingCurrencies,
      required: true,
      default: "USD",
    },
    rubExchangeRate: {
      type: Number,
      required: true,
      default: 92,
      min: 1,
    },
  },
  {
    collection: "app_settings",
    timestamps: true,
  },
);

export type AppSettingsDocument = HydratedDocument<AppSettingsRecord>;

export const AppSettingsModel = model<AppSettingsRecord>("AppSettings", appSettingsSchema);
