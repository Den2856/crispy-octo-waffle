import { randomBytes } from "node:crypto";
import { Types } from "mongoose";
import { AppError } from "../middleware/error.middleware.js";
import { BookingModel } from "../models/booking.model.js";
import { PaymentModel, paymentProviders, paymentStatuses, paymentTypes, } from "../models/payment.model.js";
import { getPublicAppSettings } from "./settings.service.js";
function assertAuthenticatedUser(user) {
    if (!user) {
        throw new AppError("Unauthorized", 401);
    }
}
function assertAdminUser(user) {
    assertAuthenticatedUser(user);
    if (user.role !== "admin") {
        throw new AppError("Forbidden", 403);
    }
}
function assertObjectId(id, label) {
    if (!Types.ObjectId.isValid(id)) {
        throw new AppError(`${label} is invalid`, 400);
    }
}
function normalizeString(value) {
    return value.trim();
}
function isPaymentProvider(value) {
    return paymentProviders.includes(value);
}
function isPaymentStatus(value) {
    return paymentStatuses.includes(value);
}
function isPaymentType(value) {
    return paymentTypes.includes(value);
}
function getUserObjectId(user) {
    return Types.ObjectId.isValid(user.id) ? new Types.ObjectId(user.id) : null;
}
function canAccessBooking(booking, user) {
    if (user.role === "admin") {
        return true;
    }
    if (booking.userId && booking.userId.toString() === user.id) {
        return true;
    }
    return Boolean(booking.email && booking.email === user.email);
}
function getPaymentReference() {
    return `PAY-${Date.now().toString(36).toUpperCase()}-${randomBytes(3).toString("hex").toUpperCase()}`;
}
function toPaymentDto(payment) {
    if (!payment) {
        return null;
    }
    return {
        id: payment.id,
        bookingId: payment.bookingId.toString(),
        userId: payment.userId?.toString() || null,
        provider: payment.provider,
        status: payment.status,
        type: payment.type,
        amountUsd: payment.amountUsd,
        currency: payment.currency,
        reference: payment.reference,
        notes: payment.notes,
        paidAt: payment.paidAt?.toISOString() || null,
        createdAt: payment.get("createdAt").toISOString(),
        updatedAt: payment.get("updatedAt").toISOString(),
    };
}
async function getBookingOrThrow(bookingId) {
    assertObjectId(bookingId, "Booking id");
    const booking = await BookingModel.findById(bookingId).exec();
    if (!booking) {
        throw new AppError("Booking not found", 404);
    }
    return booking;
}
async function applyPaymentSideEffects(paymentId) {
    const payment = await PaymentModel.findById(paymentId).exec();
    if (!payment || payment.status !== "paid" || payment.type !== "rental") {
        return;
    }
    const booking = await BookingModel.findById(payment.bookingId).exec();
    if (!booking || booking.status !== "pending") {
        return;
    }
    booking.status = "confirmed";
    await booking.save();
}
export async function createPayment(input, user) {
    assertAuthenticatedUser(user);
    const booking = await getBookingOrThrow(input.bookingId);
    if (!canAccessBooking(booking, user)) {
        throw new AppError("Forbidden", 403);
    }
    const provider = input.provider && isPaymentProvider(input.provider) ? input.provider : "mock";
    const type = input.type && isPaymentType(input.type) ? input.type : "rental";
    const fallbackAmount = type === "deposit" ? Math.max(500, Math.round(booking.totalAmountUsd * 0.25)) : booking.totalAmountUsd;
    const amountUsd = Math.max(0, Number(input.amountUsd) || fallbackAmount);
    const status = input.markPaid || provider === "mock" ? "paid" : "pending";
    const settings = await getPublicAppSettings();
    const payment = await PaymentModel.create({
        bookingId: new Types.ObjectId(booking.id),
        userId: booking.userId || getUserObjectId(user),
        provider,
        type,
        amountUsd,
        status,
        currency: settings.billingCurrency,
        reference: getPaymentReference(),
        notes: normalizeString(input.notes || ""),
        paidAt: status === "paid" ? new Date() : null,
    });
    await applyPaymentSideEffects(payment.id);
    return toPaymentDto(payment);
}
export async function getMyPayments(user) {
    assertAuthenticatedUser(user);
    const query = user.role === "admin"
        ? {}
        : {
            $or: [
                ...(Types.ObjectId.isValid(user.id) ? [{ userId: new Types.ObjectId(user.id) }] : []),
                {
                    bookingId: {
                        $in: await BookingModel.find({
                            email: user.email,
                        }).distinct("_id"),
                    },
                },
            ],
        };
    const payments = await PaymentModel.find(query)
        .sort({
        createdAt: -1,
    })
        .limit(user.role === "admin" ? 160 : 80)
        .exec();
    return payments.map((payment) => toPaymentDto(payment));
}
export async function getBookingPayments(bookingId, user) {
    assertAuthenticatedUser(user);
    const booking = await getBookingOrThrow(bookingId);
    if (!canAccessBooking(booking, user)) {
        throw new AppError("Forbidden", 403);
    }
    const payments = await PaymentModel.find({
        bookingId: new Types.ObjectId(booking.id),
    })
        .sort({
        createdAt: -1,
    })
        .exec();
    return payments.map((payment) => toPaymentDto(payment));
}
export async function getAdminPayments(user) {
    assertAdminUser(user);
    const payments = await PaymentModel.find({})
        .sort({
        createdAt: -1,
    })
        .limit(160)
        .exec();
    return payments.map((payment) => toPaymentDto(payment));
}
export async function updatePayment(paymentId, input, user) {
    assertAdminUser(user);
    assertObjectId(paymentId, "Payment id");
    const payment = await PaymentModel.findById(paymentId).exec();
    if (!payment) {
        throw new AppError("Payment not found", 404);
    }
    if (!isPaymentStatus(input.status)) {
        throw new AppError("Payment status is invalid", 400);
    }
    payment.status = input.status;
    if (input.status === "paid" && !payment.paidAt) {
        payment.paidAt = new Date();
    }
    if (input.status !== "paid") {
        payment.paidAt = null;
    }
    if (input.notes !== undefined) {
        payment.notes = normalizeString(input.notes);
    }
    await payment.save();
    await applyPaymentSideEffects(payment.id);
    return toPaymentDto(payment);
}
