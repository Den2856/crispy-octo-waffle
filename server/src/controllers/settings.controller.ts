import type { NextFunction, Request, Response } from "express";
import { getAuthenticatedUser } from "../services/auth.service.js";
import {
  getAdminAppSettings,
  getPublicAppSettings,
  updateAdminAppSettings,
} from "../services/settings.service.js";

export async function getPublicSettingsController(
  _request: Request,
  response: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const settings = await getPublicAppSettings();

    response.status(200).json({
      success: true,
      data: settings,
    });
  } catch (error) {
    next(error);
  }
}

export async function getAdminSettingsController(
  request: Request,
  response: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const user = await getAuthenticatedUser(request);
    const settings = await getAdminAppSettings(user);

    response.status(200).json({
      success: true,
      data: settings,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateAdminSettingsController(
  request: Request,
  response: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const user = await getAuthenticatedUser(request);
    const settings = await updateAdminAppSettings(
      {
        billingCurrency: String(request.body.billingCurrency || ""),
        rubExchangeRate: Number(request.body.rubExchangeRate) || 0,
      },
      user,
    );

    response.status(200).json({
      success: true,
      data: settings,
    });
  } catch (error) {
    next(error);
  }
}
