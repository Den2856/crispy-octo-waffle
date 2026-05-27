import { randomBytes } from "node:crypto";
import { Types } from "mongoose";
import { AppError } from "../middleware/error.middleware.js";
import { BookingModel, type BookingDocument } from "../models/booking.model.js";
import {
  PaymentModel,
  type PaymentDocument,
  paymentProviders,
  paymentStatuses,
  paymentTypes,
  type PaymentProvider,
  type PaymentStatus,
  type PaymentType,
} from "../models/payment.model.js";
import type { PublicUser } from "./auth.service.js";
import { getPublicAppSettings } from "./settings.service.js";

type CreatePaymentInput = {
  bookingId: string;
  provider: string;
  type: string;
  amountUsd: number;
  markPaid: boolean;
  notes: string;
};

type UpdatePaymentInput = {
  status: string;
  notes: string;
};

function assertAuthenticatedUser(user: PublicUser | null): asserts user is PublicUser {
  if (!user) {
    throw new AppError("Unauthorized", 401);
  }
}

function assertAdminUser(user: PublicUser | null): asserts user is PublicUser {
  assertAuthenticatedUser(user);

  if (user.role !== "admin") {
    throw new AppError("Forbidden", 403);
  }
}

function assertObjectId(id: string, label: string): void {
  if (!Types.ObjectId.isValid(id)) {
    throw new AppError(`${label} is invalid`, 400);
  }
}

function normalizeString(value: string): string {
  return value.trim();
}

function isPaymentProvider(value: string): value is PaymentProvider {
  return paymentProviders.includes(value as PaymentProvider);
}

function isPaymentStatus(value: string): value is PaymentStatus {
  return paymentStatuses.includes(value as PaymentStatus);
}

function isPaymentType(value: string): value is PaymentType {
  return paymentTypes.includes(value as PaymentType);
}

function getUserObjectId(user: PublicUser): Types.ObjectId | null {
  return Types.ObjectId.isValid(user.id) ? new Types.ObjectId(user.id) : null;
}

function canAccessBooking(booking: BookingDocument, user: PublicUser): boolean {
  if (user.role === "admin") {
    return true;
  }

  if (booking.userId && booking.userId.toString() === user.id) {
    return true;
  }

  return Boolean(booking.email && booking.email === user.email);
}

function getPaymentReference(): string {
  return `PAY-${Date.now().toString(36).toUpperCase()}-${randomBytes(3).toString("hex").toUpperCase()}`;
}

function toPaymentDto(payment: PaymentDocument | null) {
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
    createdAt: (payment.get("createdAt") as Date).toISOString(),
    updatedAt: (payment.get("updatedAt") as Date).toISOString(),
  };
}

async function getBookingOrThrow(bookingId: string): Promise<BookingDocument> {
  assertObjectId(bookingId, "Booking id");

  const booking = await BookingModel.findById(bookingId).exec();

  if (!booking) {
    throw new AppError("Booking not found", 404);
  }

  return booking;
}

async function applyPaymentSideEffects(paymentId: string): Promise<void> {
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

export async function createPayment(input: CreatePaymentInput, user: PublicUser | null) {
  assertAuthenticatedUser(user);

  const booking = await getBookingOrThrow(input.bookingId);

  if (!canAccessBooking(booking, user)) {
    throw new AppError("Forbidden", 403);
  }

  const provider = input.provider && isPaymentProvider(input.provider) ? input.provider : "mock";
  const type = input.type && isPaymentType(input.type) ? input.type : "rental";
  const fallbackAmount = type === "deposit" ? Math.max(500, Math.round(booking.totalAmountUsd * 0.25)) : booking.totalAmountUsd;
  const amountUsd = Math.max(0, Number(input.amountUsd) || fallbackAmount);
  const status: PaymentStatus = input.markPaid || provider === "mock" ? "paid" : "pending";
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

export async function getMyPayments(user: PublicUser | null) {
  assertAuthenticatedUser(user);

  const query =
    user.role === "admin"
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

export async function getBookingPayments(bookingId: string, user: PublicUser | null) {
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

export async function getAdminPayments(user: PublicUser | null) {
  assertAdminUser(user);

  const payments = await PaymentModel.find({})
    .sort({
      createdAt: -1,
    })
    .limit(160)
    .exec();

  return payments.map((payment) => toPaymentDto(payment));
}

export async function updatePayment(paymentId: string, input: UpdatePaymentInput, user: PublicUser | null) {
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
