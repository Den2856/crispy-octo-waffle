import { Schema, model } from "mongoose";
export const billingCurrencies = ["USD", "RUB"];
const appSettingsSchema = new Schema({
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
}, {
    collection: "app_settings",
    timestamps: true,
});
export const AppSettingsModel = model("AppSettings", appSettingsSchema);
