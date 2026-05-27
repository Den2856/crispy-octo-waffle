import type { NextFunction, Request, Response } from "express";
import { getAuthenticatedUser } from "../services/auth.service.js";
import {
  createPaymentCard,
  deletePaymentCard,
  getMyPaymentCards,
  setDefaultPaymentCard,
} from "../services/payment-card.service.js";

function readString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

export async function getMyPaymentCardsController(
  request: Request,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = await getAuthenticatedUser(request);
    const cards = await getMyPaymentCards(user);

    response.status(200).json({
      success: true,
      data: cards,
    });
  } catch (error) {
    next(error);
  }
}

export async function createPaymentCardController(
  request: Request,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = await getAuthenticatedUser(request);
    const body = request.body as Record<string, unknown>;
    const card = await createPaymentCard(
      {
        rawPayload: body,
        provider: readString(body.provider),
        providerCardToken: readString(body.providerCardToken),
        brand: readString(body.brand),
        last4: readString(body.last4),
        holderName: readString(body.holderName),
        expiryMonth: Number(body.expiryMonth),
        expiryYear: Number(body.expiryYear),
        makeDefault: Boolean(body.makeDefault),
        consentAccepted: Boolean(body.consentAccepted),
      },
      user,
      {
        ipAddress: request.ip || request.socket.remoteAddress || "",
        userAgent: readString(request.headers["user-agent"]),
      }
    );

    response.status(201).json({
      success: true,
      data: card,
    });
  } catch (error) {
    next(error);
  }
}

export async function setDefaultPaymentCardController(
  request: Request,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = await getAuthenticatedUser(request);
    const card = await setDefaultPaymentCard(String(request.params.cardId || ""), user);

    response.status(200).json({
      success: true,
      data: card,
    });
  } catch (error) {
    next(error);
  }
}

export async function deletePaymentCardController(
  request: Request,
  response: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = await getAuthenticatedUser(request);
    const result = await deletePaymentCard(String(request.params.cardId || ""), user);

    response.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
}
