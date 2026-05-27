import { Types } from "mongoose";
import { AppError } from "../../middleware/error.middleware.js";
import { BookingModel, type BookingDocument, type BookingStatus } from "../../models/booking.model.js";
import { assertVehicleOperationalAvailability } from "../fleet-operations.service.js";
import { formatAdminDate, getBookingReference } from "./booking.helpers.js";

const scheduleHoldingStatuses: BookingStatus[] = ["pending", "confirmed", "prepared", "active"];
const scheduleEditableStatuses: BookingStatus[] = ["pending", "confirmed", "prepared"];

export function isScheduleHoldingStatus(status: BookingStatus): boolean {
  return scheduleHoldingStatuses.includes(status);
}

export function isScheduleEditableStatus(status: BookingStatus): boolean {
  return scheduleEditableStatuses.includes(status);
}

function getScheduleOverlapQuery(
  vehicleSlug: string,
  pickupDate: Date,
  dropoffDate: Date,
  excludeBookingId?: string
) {
  return {
    vehicleSlug,
    status: {
      $in: scheduleHoldingStatuses,
    },
    pickupDate: {
      $lt: dropoffDate,
    },
    dropoffDate: {
      $gt: pickupDate,
    },
    ...(excludeBookingId && Types.ObjectId.isValid(excludeBookingId)
      ? {
          _id: {
            $ne: new Types.ObjectId(excludeBookingId),
          },
        }
      : {}),
  };
}

async function getScheduleConflict(
  vehicleSlug: string,
  pickupDate: Date,
  dropoffDate: Date,
  excludeBookingId?: string
): Promise<BookingDocument | null> {
  return BookingModel.findOne(
    getScheduleOverlapQuery(vehicleSlug, pickupDate, dropoffDate, excludeBookingId)
  )
    .sort({
      pickupDate: 1,
      createdAt: -1,
    })
    .exec();
}

export async function assertVehicleAvailability(
  vehicleSlug: string,
  pickupDate: Date,
  dropoffDate: Date,
  excludeBookingId?: string
): Promise<void> {
  await assertVehicleOperationalAvailability(vehicleSlug, pickupDate, dropoffDate);

  const conflictingBooking = await getScheduleConflict(
    vehicleSlug,
    pickupDate,
    dropoffDate,
    excludeBookingId
  );

  if (!conflictingBooking) {
    return;
  }

  throw new AppError(
    `Vehicle is already assigned to ${getBookingReference(conflictingBooking.id)} from ${formatAdminDate(
      conflictingBooking.pickupDate
    )} to ${formatAdminDate(conflictingBooking.dropoffDate)}.`,
    409
  );
}
