import { getDatabaseState } from "../config/db.js";
import { AppError } from "../middleware/error.middleware.js";
import {
  AppSettingsModel,
  billingCurrencies,
  type AppSettingsDocument,
  type BillingCurrency,
} from "../models/app-settings.model.js";
import type { PublicUser } from "./auth.service.js";

export type PublicAppSettings = {
  billingCurrency: BillingCurrency;
  rubExchangeRate: number;
  updatedAt: string | null;
};

export type UpdateAppSettingsInput = {
  billingCurrency: string;
  rubExchangeRate: number;
};

export const defaultAppSettings: PublicAppSettings = {
  billingCurrency: "USD",
  rubExchangeRate: 92,
  updatedAt: null,
};

function assertAdminUser(user: PublicUser | null): asserts user is PublicUser {
  if (!user) {
    throw new AppError("Unauthorized", 401);
  }

  if (user.role !== "admin") {
    throw new AppError("Forbidden", 403);
  }
}

function isBillingCurrency(value: string): value is BillingCurrency {
  return billingCurrencies.includes(value as BillingCurrency);
}

function toPublicSettings(settings: AppSettingsDocument | null): PublicAppSettings {
  if (!settings) {
    return defaultAppSettings;
  }

  return {
    billingCurrency: settings.billingCurrency,
    rubExchangeRate: settings.rubExchangeRate,
    updatedAt: settings.updatedAt ? settings.updatedAt.toISOString() : null,
  };
}

async function getSettingsDocument(): Promise<AppSettingsDocument | null> {
  if (getDatabaseState() !== "connected") {
    return null;
  }

  const existing = await AppSettingsModel.findOne({ key: "global" }).exec();

  if (existing) {
    return existing;
  }

  return AppSettingsModel.create({
    key: "global",
    billingCurrency: defaultAppSettings.billingCurrency,
    rubExchangeRate: defaultAppSettings.rubExchangeRate,
  });
}

export async function getPublicAppSettings(): Promise<PublicAppSettings> {
  return toPublicSettings(await getSettingsDocument());
}

export async function getAdminAppSettings(user: PublicUser | null): Promise<PublicAppSettings> {
  assertAdminUser(user);
  return getPublicAppSettings();
}

export async function updateAdminAppSettings(
  input: UpdateAppSettingsInput,
  user: PublicUser | null,
): Promise<PublicAppSettings> {
  assertAdminUser(user);

  if (getDatabaseState() !== "connected") {
    throw new AppError("Database is required to update settings", 503);
  }

  const billingCurrency = String(input.billingCurrency || "").toUpperCase();

  if (!isBillingCurrency(billingCurrency)) {
    throw new AppError("Billing currency is invalid", 400);
  }

  const rubExchangeRate = Math.max(1, Number(input.rubExchangeRate) || 0);

  const settings = await AppSettingsModel.findOneAndUpdate(
    { key: "global" },
    {
      key: "global",
      billingCurrency,
      rubExchangeRate,
    },
    {
      new: true,
      upsert: true,
      setDefaultsOnInsert: true,
    },
  ).exec();

  return toPublicSettings(settings);
}
