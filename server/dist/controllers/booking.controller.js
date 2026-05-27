import { getAuthenticatedUser } from "../services/auth.service.js";
import { createBooking, getFleetVehicleStatus, getAdminBookings, getBookingCalendar, getBookingDetail, getLoyaltyBilling, getUserBookingDashboard, updateBookingSchedule, updateBookingStatus, } from "../services/booking.service.js";
import { resolveLocale } from "../types/locale.js";
export async function createBookingController(request, response, next) {
    try {
        const user = await getAuthenticatedUser(request);
        const booking = await createBooking({
            fullName: String(request.body.fullName || ""),
            vehicleSlug: String(request.body.vehicleSlug || ""),
            pickupDate: String(request.body.pickupDate || ""),
            dropoffDate: String(request.body.dropoffDate || ""),
            pickupLocationSlug: String(request.body.pickupLocationSlug || ""),
            dropoffLocationSlug: String(request.body.dropoffLocationSlug || ""),
            addonSelections: Array.isArray(request.body.addonSelections)
                ? request.body.addonSelections.map((selection) => ({
                    addonCode: String(selection?.addonCode || ""),
                    quantity: Number(selection?.quantity) || 0,
                }))
                : [],
            promoCode: String(request.body.promoCode || ""),
            serviceSlug: String(request.body.serviceSlug || ""),
            locale: resolveLocale(request.body.locale),
        }, user);
        response.status(201).json({
            success: true,
            data: booking,
        });
    }
    catch (error) {
        next(error);
    }
}
export async function getMyBookingDashboardController(request, response, next) {
    try {
        const user = await getAuthenticatedUser(request);
        if (!user) {
            response.status(401).json({
                success: false,
                message: "Unauthorized",
            });
            return;
        }
        const dashboard = await getUserBookingDashboard(user);
        response.status(200).json({
            success: true,
            data: dashboard,
        });
    }
    catch (error) {
        next(error);
    }
}
export async function getLoyaltyBillingController(request, response, next) {
    try {
        const user = await getAuthenticatedUser(request);
        if (!user) {
            response.status(401).json({
                success: false,
                message: "Unauthorized",
            });
            return;
        }
        const billing = await getLoyaltyBilling(user);
        response.status(200).json({
            success: true,
            data: billing,
        });
    }
    catch (error) {
        next(error);
    }
}
export async function getBookingCalendarController(request, response, next) {
    try {
        const user = await getAuthenticatedUser(request);
        if (!user) {
            response.status(401).json({
                success: false,
                message: "Unauthorized",
            });
            return;
        }
        const calendar = await getBookingCalendar(user);
        response.status(200).json({
            success: true,
            data: calendar,
        });
    }
    catch (error) {
        next(error);
    }
}
export async function getBookingDetailController(request, response, next) {
    try {
        const user = await getAuthenticatedUser(request);
        if (!user) {
            response.status(401).json({
                success: false,
                message: "Unauthorized",
            });
            return;
        }
        const booking = await getBookingDetail(String(request.params.bookingId || ""), user);
        response.status(200).json({
            success: true,
            data: booking,
        });
    }
    catch (error) {
        next(error);
    }
}
export async function getAdminBookingsController(request, response, next) {
    try {
        const user = await getAuthenticatedUser(request);
        if (!user) {
            response.status(401).json({
                success: false,
                message: "Unauthorized",
            });
            return;
        }
        const bookings = await getAdminBookings(user);
        response.status(200).json({
            success: true,
            data: bookings,
        });
    }
    catch (error) {
        next(error);
    }
}
export async function getFleetVehicleStatusController(request, response, next) {
    try {
        const user = await getAuthenticatedUser(request);
        if (!user) {
            response.status(401).json({
                success: false,
                message: "Unauthorized",
            });
            return;
        }
        const fleetStatus = await getFleetVehicleStatus(user);
        response.status(200).json({
            success: true,
            data: fleetStatus,
        });
    }
    catch (error) {
        next(error);
    }
}
export async function updateBookingStatusController(request, response, next) {
    try {
        const user = await getAuthenticatedUser(request);
        if (!user) {
            response.status(401).json({
                success: false,
                message: "Unauthorized",
            });
            return;
        }
        const booking = await updateBookingStatus(String(request.params.bookingId || ""), String(request.body.status || ""), user);
        response.status(200).json({
            success: true,
            data: booking,
        });
    }
    catch (error) {
        next(error);
    }
}
export async function updateBookingScheduleController(request, response, next) {
    try {
        const user = await getAuthenticatedUser(request);
        if (!user) {
            response.status(401).json({
                success: false,
                message: "Unauthorized",
            });
            return;
        }
        const booking = await updateBookingSchedule(String(request.params.bookingId || ""), {
            pickupDate: String(request.body.pickupDate || ""),
            dropoffDate: String(request.body.dropoffDate || ""),
        }, user);
        response.status(200).json({
            success: true,
            data: booking,
        });
    }
    catch (error) {
        next(error);
    }
}
