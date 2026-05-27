import type { BookingDocument } from "../../models/booking.model.js";
import { addDays, getBookingReference, startOfDay } from "./booking.helpers.js";
import { isScheduleHoldingStatus } from "./booking-availability.js";
import type { FleetVehicleScheduleItem, ResolvedBookingRecord } from "./booking.types.js";

export function toFleetScheduleItem( booking: BookingDocument, resolved: ResolvedBookingRecord ): FleetVehicleScheduleItem {

  return {
    id: resolved.id,
    referenceCode: getBookingReference(resolved.id),
    fullName: booking.fullName,
    email: booking.email,
    pickupDate: resolved.pickupDate.toISOString(),
    dropoffDate: resolved.dropoffDate.toISOString(),
    rentalDays: resolved.rentalDays,
    totalAmountUsd: resolved.totalAmountUsd,
    status: resolved.status,
  };
}

export function getVehicleCurrentBooking(  bookings: BookingDocument[],  now: Date ): BookingDocument | null {
  return (
    bookings.find(
      (booking) =>
        isScheduleHoldingStatus(booking.status) &&
        booking.pickupDate.getTime() <= now.getTime() &&
        booking.dropoffDate.getTime() > now.getTime()
    ) || null
  );
}

export function getVehicleNextBooking( bookings: BookingDocument[], now: Date ): BookingDocument | null {

  return (
    bookings.find(
      (booking) =>
        isScheduleHoldingStatus(booking.status) &&
        booking.dropoffDate.getTime() > now.getTime()
    ) || null
  );
}

export function getVehicleNextAvailableAt(bookings: BookingDocument[], now: Date): string | null {

  const relevantBookings = bookings
    .filter(
      (booking) =>
        isScheduleHoldingStatus(booking.status) &&
        booking.dropoffDate.getTime() > now.getTime()
    )
    .sort((left, right) => left.pickupDate.getTime() - right.pickupDate.getTime());

  if (!relevantBookings.length) {
    return null;
  }

  const firstBooking = relevantBookings[0];

  if (firstBooking.pickupDate.getTime() > now.getTime()) {
    return null;
  }

  let currentEnd = firstBooking.dropoffDate;

  for (const booking of relevantBookings.slice(1)) {
    if (booking.pickupDate.getTime() > currentEnd.getTime()) {
      break;
    }

    if (booking.dropoffDate.getTime() > currentEnd.getTime()) {
      currentEnd = booking.dropoffDate;
    }
  }

  return currentEnd.toISOString();
}

export function getVehicleConflictCount(bookings: BookingDocument[]): number {

  const relevantBookings = bookings.filter((booking) => isScheduleHoldingStatus(booking.status));
  let conflictCount = 0;

  for (let leftIndex = 0; leftIndex < relevantBookings.length; leftIndex += 1) {
    for (let rightIndex = leftIndex + 1; rightIndex < relevantBookings.length; rightIndex += 1) {
      const left = relevantBookings[leftIndex];
      const right = relevantBookings[rightIndex];

      if (
        left.pickupDate.getTime() < right.dropoffDate.getTime() &&
        left.dropoffDate.getTime() > right.pickupDate.getTime()
      ) {
        conflictCount += 1;
      }
    }
  }

  return conflictCount;
}

export function getVehicleUtilizationRate(bookings: BookingDocument[], today: Date): number {
  
  const horizonEnd = addDays(today, 30);
  const occupiedDays = new Set<string>();

  for (const booking of bookings) {
    if (!isScheduleHoldingStatus(booking.status)) {
      continue;
    }

    const intervalStart =
      booking.pickupDate.getTime() > today.getTime() ? booking.pickupDate : today;
    const intervalEnd =
      booking.dropoffDate.getTime() < horizonEnd.getTime() ? booking.dropoffDate : horizonEnd;

    for (
      let cursor = startOfDay(intervalStart);
      cursor.getTime() < intervalEnd.getTime();
      cursor = addDays(cursor, 1)
    ) {
      occupiedDays.add(cursor.toISOString().slice(0, 10));
    }
  }

  return Math.min(100, Math.round((occupiedDays.size / 30) * 100));
}
