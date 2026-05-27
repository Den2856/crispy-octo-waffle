import { Types } from "mongoose";
import { AppError } from "../../middleware/error.middleware.js";
import { bookingStatuses } from "../../models/booking.model.js";
import { calculateRentalQuoteFromRates } from "../../utils/pricing.js";
export function normalizeString(value) {
    return value.trim();
}
export function parseDate(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
        throw new AppError("Date is invalid", 400);
    }
    return date;
}
export function startOfDay(value) {
    const next = new Date(value);
    next.setHours(0, 0, 0, 0);
    return next;
}
export function addDays(value, amount) {
    const next = new Date(value);
    next.setDate(next.getDate() + amount);
    return next;
}
export function addMonths(value, amount) {
    const next = new Date(value);
    next.setMonth(next.getMonth() + amount);
    return next;
}
export function getRentalDays(pickupDate, dropoffDate) {
    const millisecondsPerDay = 1000 * 60 * 60 * 24;
    const differenceInMilliseconds = dropoffDate.getTime() - pickupDate.getTime();
    return Math.max(1, Math.ceil(differenceInMilliseconds / millisecondsPerDay));
}
export function getRentalQuoteOrThrow(rates, rentalDays) {
    try {
        return calculateRentalQuoteFromRates(rates, rentalDays);
    }
    catch {
        throw new AppError("Vehicle rental rates are not configured", 500);
    }
}
export function getLocalizedString(value, locale) {
    return value[locale] || value.en || value.ru;
}
export function getBookingReference(bookingId) {
    return `LXR-${bookingId.slice(-6).toUpperCase()}`;
}
export function formatAdminDate(value) {
    return new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    }).format(value);
}
export function getStatusNote(status, locale) {
    const notes = {
        pending: {
            ru: "Заявка получена. Менеджер Luxerra проверяет доступность автомобиля и свяжется с вами.",
            en: "Your request has been received. A Luxerra manager is checking vehicle availability and will contact you shortly.",
        },
        confirmed: {
            ru: "Бронирование подтверждено. Автомобиль закреплён за вами и команда готовит детали поездки.",
            en: "Your booking is confirmed. The vehicle is reserved and the team is preparing your trip details.",
        },
        prepared: {
            ru: "Автомобиль проходит финальную подготовку перед выдачей, а маршрут и детали подачи уже согласованы.",
            en: "The vehicle is being prepared for handoff, and your delivery timeline is being finalized.",
        },
        active: {
            ru: "Аренда активна. Если нужен консьерж-сопровождение или изменения по маршруту, команда уже в курсе вашего заказа.",
            en: "Your rental is active. The concierge team is already synced on your booking if you need route changes or support.",
        },
        completed: {
            ru: "Поездка завершена. Спасибо, что выбрали Luxerra.",
            en: "This booking has been completed. Thank you for choosing Luxerra.",
        },
        cancelled: {
            ru: "Бронирование отменено. Если нужна новая заявка, команда Luxerra поможет подобрать другой автомобиль.",
            en: "This booking was cancelled. If you need another reservation, the Luxerra team can help arrange a replacement vehicle.",
        },
    };
    return notes[status][locale];
}
export function assertAuthenticatedUser(user) {
    if (!user) {
        throw new AppError("Unauthorized", 401);
    }
}
export function assertAdminUser(user) {
    assertAuthenticatedUser(user);
    if (user.role !== "admin") {
        throw new AppError("Forbidden", 403);
    }
}
export function assertBookingId(bookingId) {
    if (!Types.ObjectId.isValid(bookingId)) {
        throw new AppError("Booking id is invalid", 400);
    }
}
export function isValidBookingStatus(value) {
    return bookingStatuses.includes(value);
}
