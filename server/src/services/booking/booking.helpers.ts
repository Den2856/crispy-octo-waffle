import { Types } from "mongoose";
import { AppError } from "../../middleware/error.middleware.js";
import { bookingStatuses, type BookingStatus } from "../../models/booking.model.js";
import type { Locale } from "../../types/locale.js";
import { calculateRentalQuoteFromRates, type RentalRate } from "../../utils/pricing.js";
import type { PublicUser } from "../auth.service.js";

export function normalizeString(value: string): string {
  return value.trim();
}

export function parseDate(value: string): Date {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw new AppError("Date is invalid", 400);
  }

  return date;
}

export function startOfDay(value: Date): Date {
  const next = new Date(value);
  next.setHours(0, 0, 0, 0);
  return next;
}

export function addDays(value: Date, amount: number): Date {
  const next = new Date(value);
  next.setDate(next.getDate() + amount);
  return next;
}

export function addMonths(value: Date, amount: number): Date {
  const next = new Date(value);
  next.setMonth(next.getMonth() + amount);
  return next;
}

export function getRentalDays(pickupDate: Date, dropoffDate: Date): number {
  const millisecondsPerDay = 1000 * 60 * 60 * 24;
  const differenceInMilliseconds = dropoffDate.getTime() - pickupDate.getTime();
  return Math.max(1, Math.ceil(differenceInMilliseconds / millisecondsPerDay));
}

export function getRentalQuoteOrThrow(rates: RentalRate[], rentalDays: number) {
  try {
    return calculateRentalQuoteFromRates(rates, rentalDays);
  } catch {
    throw new AppError("Vehicle rental rates are not configured", 500);
  }
}

export function getLocalizedString(value: { ru: string; en: string }, locale: Locale): string {
  return value[locale] || value.en || value.ru;
}

export function getBookingReference(bookingId: string): string {
  return `LXR-${bookingId.slice(-6).toUpperCase()}`;
}

export function formatAdminDate(value: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(value);
}

export function getStatusNote(status: BookingStatus, locale: Locale): string {
  const notes: Record<BookingStatus, { ru: string; en: string }> = {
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

export function assertAuthenticatedUser(user: PublicUser | null): asserts user is PublicUser {
  if (!user) {
    throw new AppError("Unauthorized", 401);
  }
}

export function assertAdminUser(user: PublicUser | null): asserts user is PublicUser {
  assertAuthenticatedUser(user);

  if (user.role !== "admin") {
    throw new AppError("Forbidden", 403);
  }
}

export function assertBookingId(bookingId: string): void {
  if (!Types.ObjectId.isValid(bookingId)) {
    throw new AppError("Booking id is invalid", 400);
  }
}

export function isValidBookingStatus(value: string): value is BookingStatus {
  return bookingStatuses.includes(value as BookingStatus);
}
