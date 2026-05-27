import express from "express";
import path from "node:path";
import { env } from "./config/env.js";
import { errorHandler, notFoundHandler } from "./middleware/error.middleware.js";
import authRoutes from "./routes/auth.routes.js";
import bookingRoutes from "./routes/booking.routes.js";
import fleetOperationsRoutes from "./routes/fleet-operations.routes.js";
import healthRoutes from "./routes/health.routes.js";
import newsRoutes from "./routes/news.routes.js";
import offersRoutes from "./routes/offers.routes.js";
import paymentCardRoutes from "./routes/payment-card.routes.js";
import paymentRoutes from "./routes/payment.routes.js";
import platformServicesRoutes from "./routes/platform-services.routes.js";
import settingsRoutes from "./routes/settings.routes.js";
import testimonialRoutes from "./routes/testimonial.routes.js";
import vehicleRoutes from "./routes/vehicle.routes.js";
export function createApp() {
    const app = express();
    app.use((request, response, next) => {
        const requestOrigin = request.headers.origin;
        const allowedOrigin = requestOrigin && requestOrigin === env.clientUrl ? requestOrigin : env.clientUrl;
        response.header("Access-Control-Allow-Origin", allowedOrigin);
        response.header("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS");
        response.header("Access-Control-Allow-Headers", "Content-Type, Authorization");
        response.header("Access-Control-Allow-Credentials", "true");
        response.header("Vary", "Origin");
        if (request.method === "OPTIONS") {
            response.sendStatus(204);
            return;
        }
        next();
    });
    app.use(express.json({ limit: "1mb" }));
    app.use(express.urlencoded({ extended: true }));
    app.use("/uploads", express.static(path.resolve(process.cwd(), "uploads")));
    app.get("/", (_request, response) => {
        response.status(200).json({
            message: "Luxerra server is running",
        });
    });
    app.use("/api/auth", authRoutes);
    app.use("/api/bookings", bookingRoutes);
    app.use("/api/health", healthRoutes);
    app.use("/api/news", newsRoutes);
    app.use("/api/offers", offersRoutes);
    app.use("/api/operations", fleetOperationsRoutes);
    app.use("/api/payment-cards", paymentCardRoutes);
    app.use("/api/payments", paymentRoutes);
    app.use("/api/services", platformServicesRoutes);
    app.use("/api/settings", settingsRoutes);
    app.use("/api/testimonials", testimonialRoutes);
    app.use("/api/vehicles", vehicleRoutes);
    app.use(notFoundHandler);
    app.use(errorHandler);
    return app;
}
