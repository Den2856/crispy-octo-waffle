import { Types } from "mongoose";
import { AppError } from "../../middleware/error.middleware.js";
import { BookingModel } from "../../models/booking.model.js";
import { assertVehicleOperationalAvailability } from "../fleet-operations.service.js";
import { formatAdminDate, getBookingReference } from "./booking.helpers.js";
const scheduleHoldingStatuses = ["pending", "confirmed", "prepared", "active"];
const scheduleEditableStatuses = ["pending", "confirmed", "prepared"];
export function isScheduleHoldingStatus(status) {
    return scheduleHoldingStatuses.includes(status);
}
export function isScheduleEditableStatus(status) {
    return scheduleEditableStatuses.includes(status);
}
function getScheduleOverlapQuery(vehicleSlug, pickupDate, dropoffDate, excludeBookingId) {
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
async function getScheduleConflict(vehicleSlug, pickupDate, dropoffDate, excludeBookingId) {
    return BookingModel.findOne(getScheduleOverlapQuery(vehicleSlug, pickupDate, dropoffDate, excludeBookingId))
        .sort({
        pickupDate: 1,
        createdAt: -1,
    })
        .exec();
}
export async function assertVehicleAvailability(vehicleSlug, pickupDate, dropoffDate, excludeBookingId) {
    await assertVehicleOperationalAvailability(vehicleSlug, pickupDate, dropoffDate);
    const conflictingBooking = await getScheduleConflict(vehicleSlug, pickupDate, dropoffDate, excludeBookingId);
    if (!conflictingBooking) {
        return;
    }
    throw new AppError(`Vehicle is already assigned to ${getBookingReference(conflictingBooking.id)} from ${formatAdminDate(conflictingBooking.pickupDate)} to ${formatAdminDate(conflictingBooking.dropoffDate)}.`, 409);
}
