import { Router } from "express";
import {
  createBookingController,
  getFleetVehicleStatusController,
  getAdminBookingsController,
  getBookingCalendarController,
  getBookingDetailController,
  getLoyaltyBillingController,
  getMyBookingDashboardController,
  updateBookingScheduleController,
  updateBookingStatusController,
} from "../controllers/booking.controller.js";

const bookingRoutes = Router();

bookingRoutes.get("/me/dashboard", getMyBookingDashboardController);
bookingRoutes.get("/me/loyalty", getLoyaltyBillingController);
bookingRoutes.get("/calendar", getBookingCalendarController);
bookingRoutes.get("/admin/fleet", getFleetVehicleStatusController);
bookingRoutes.get("/admin", getAdminBookingsController);
bookingRoutes.get("/:bookingId", getBookingDetailController);
bookingRoutes.patch("/:bookingId/schedule", updateBookingScheduleController);
bookingRoutes.patch("/:bookingId/status", updateBookingStatusController);
bookingRoutes.post("/", createBookingController);

export default bookingRoutes;
