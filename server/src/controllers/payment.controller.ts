import type { NextFunction, Request, Response } from "express";
import { getAuthenticatedUser } from "../services/auth.service.js";
import {
  createPayment,
  getAdminPayments,
  getBookingPayments,
  getMyPayments,
  updatePayment,
} from "../services/payment.service.js";

export async function createPaymentController(
  request: Request,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = await getAuthenticatedUser(request);
    const payment = await createPayment(
      {
        bookingId: String(request.body.bookingId || ""),
        provider: String(request.body.provider || ""),
        type: String(request.body.type || ""),
        amountUsd: Number(request.body.amountUsd) || 0,
        markPaid: Boolean(request.body.markPaid),
        notes: String(request.body.notes || ""),
      },
      user
    );

    response.status(201).json({
      success: true,
      data: payment,
    });
  } catch (error) {
    next(error);
  }
}

export async function getMyPaymentsController(
  request: Request,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = await getAuthenticatedUser(request);
    const payments = await getMyPayments(user);

    response.status(200).json({
      success: true,
      data: payments,
    });
  } catch (error) {
    next(error);
  }
}

export async function getBookingPaymentsController(
  request: Request,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = await getAuthenticatedUser(request);
    const payments = await getBookingPayments(String(request.params.bookingId || ""), user);

    response.status(200).json({
      success: true,
      data: payments,
    });
  } catch (error) {
    next(error);
  }
}

export async function getAdminPaymentsController(
  request: Request,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = await getAuthenticatedUser(request);
    const payments = await getAdminPayments(user);

    response.status(200).json({
      success: true,
      data: payments,
    });
  } catch (error) {
    next(error);
  }
}

export async function updatePaymentController(
  request: Request,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = await getAuthenticatedUser(request);
    const payment = await updatePayment(
      String(request.params.paymentId || ""),
      {
        status: String(request.body.status || ""),
        notes: String(request.body.notes || ""),
      },
      user
    );

    response.status(200).json({
      success: true,
      data: payment,
    });
  } catch (error) {
    next(error);
  }
}
