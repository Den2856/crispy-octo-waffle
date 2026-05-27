import { getAuthenticatedUser } from "../services/auth.service.js";
import { getAdminAppSettings, getPublicAppSettings, updateAdminAppSettings, } from "../services/settings.service.js";
export async function getPublicSettingsController(_request, response, next) {
    try {
        const settings = await getPublicAppSettings();
        response.status(200).json({
            success: true,
            data: settings,
        });
    }
    catch (error) {
        next(error);
    }
}
export async function getAdminSettingsController(request, response, next) {
    try {
        const user = await getAuthenticatedUser(request);
        const settings = await getAdminAppSettings(user);
        response.status(200).json({
            success: true,
            data: settings,
        });
    }
    catch (error) {
        next(error);
    }
}
export async function updateAdminSettingsController(request, response, next) {
    try {
        const user = await getAuthenticatedUser(request);
        const settings = await updateAdminAppSettings({
            billingCurrency: String(request.body.billingCurrency || ""),
            rubExchangeRate: Number(request.body.rubExchangeRate) || 0,
        }, user);
        response.status(200).json({
            success: true,
            data: settings,
        });
    }
    catch (error) {
        next(error);
    }
}
