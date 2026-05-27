import { createHash } from "node:crypto";
import { Types } from "mongoose";
import { AppError } from "../middleware/error.middleware.js";
import { PaymentCardModel, paymentCardBrands, paymentCardProviders, } from "../models/payment-card.model.js";
const PRIVACY_POLICY_VERSION = "2026-05-10";
const FORBIDDEN_CARD_FIELDS = [
    "cardNumber",
    "number",
    "pan",
    "primaryAccountNumber",
    "cvv",
    "cvc",
    "cvv2",
    "cvc2",
    "securityCode",
];
function assertAuthenticatedUser(user) {
    if (!user) {
        throw new AppError("Unauthorized", 401);
    }
}
function assertObjectId(id, label) {
    if (!Types.ObjectId.isValid(id)) {
        throw new AppError(`${label} is invalid`, 400);
    }
}
function getUserObjectId(user) {
    assertObjectId(user.id, "User id");
    return new Types.ObjectId(user.id);
}
function normalizeString(value) {
    return value.trim();
}
function isPaymentCardProvider(value) {
    return paymentCardProviders.includes(value);
}
function isPaymentCardBrand(value) {
    return paymentCardBrands.includes(value);
}
function normalizeProvider(value) {
    return isPaymentCardProvider(value) ? value : "mock_tokenized";
}
function normalizeBrand(value) {
    return isPaymentCardBrand(value) ? value : "unknown";
}
function assertNoRawCardData(payload) {
    const forbiddenField = FORBIDDEN_CARD_FIELDS.find((field) => payload[field] !== undefined);
    if (forbiddenField) {
        throw new AppError(`Raw card field "${forbiddenField}" is not accepted. Use a payment provider token instead.`, 400);
    }
}
function assertProviderToken(value) {
    const token = normalizeString(value);
    if (token.length < 12 || token.length > 240) {
        throw new AppError("Payment token is invalid", 400);
    }
    if (/^\d{13,19}$/.test(token.replace(/\s+/g, ""))) {
        throw new AppError("Raw card numbers are not accepted as payment tokens", 400);
    }
}
function assertCardMetadata(input) {
    assertNoRawCardData(input.rawPayload);
    assertProviderToken(input.providerCardToken);
    if (!/^\d{4}$/.test(input.last4)) {
        throw new AppError("Card last four digits are invalid", 400);
    }
    if (!normalizeString(input.holderName)) {
        throw new AppError("Card holder name is required", 400);
    }
    if (input.expiryMonth < 1 || input.expiryMonth > 12) {
        throw new AppError("Card expiry month is invalid", 400);
    }
    const currentDate = new Date();
    const currentMonth = currentDate.getUTCMonth() + 1;
    const currentYear = currentDate.getUTCFullYear();
    if (input.expiryYear < currentYear ||
        input.expiryYear > currentYear + 20 ||
        (input.expiryYear === currentYear && input.expiryMonth < currentMonth)) {
        throw new AppError("Card expiry date is invalid", 400);
    }
    if (!input.consentAccepted) {
        throw new AppError("Personal data processing consent is required", 400);
    }
}
function hashValue(value) {
    return createHash("sha256").update(value).digest("hex");
}
function getDocumentDate(document, fieldName) {
    const value = document.get(fieldName);
    return value instanceof Date ? value : new Date(String(value || ""));
}
function toPaymentCardDto(card) {
    if (!card) {
        return null;
    }
    return {
        id: card.id,
        userId: card.userId.toString(),
        provider: card.provider,
        brand: card.brand,
        last4: card.last4,
        holderName: card.holderName,
        expiryMonth: card.expiryMonth,
        expiryYear: card.expiryYear,
        isDefault: card.isDefault,
        status: card.status,
        consentAcceptedAt: card.consentAcceptedAt.toISOString(),
        privacyPolicyVersion: card.privacyPolicyVersion,
        createdAt: getDocumentDate(card, "createdAt").toISOString(),
        updatedAt: getDocumentDate(card, "updatedAt").toISOString(),
    };
}
async function ensureSingleDefault(userId, cardId) {
    await PaymentCardModel.updateMany({
        userId,
        _id: {
            $ne: cardId,
        },
    }, {
        $set: {
            isDefault: false,
        },
    }).exec();
}
async function promoteNewestDefault(userId) {
    const existingDefault = await PaymentCardModel.exists({
        userId,
        isDefault: true,
    }).exec();
    if (existingDefault) {
        return;
    }
    const newestCard = await PaymentCardModel.findOne({
        userId,
        status: "active",
    })
        .sort({
        createdAt: -1,
    })
        .exec();
    if (!newestCard) {
        return;
    }
    newestCard.isDefault = true;
    await newestCard.save();
}
export async function getMyPaymentCards(user) {
    assertAuthenticatedUser(user);
    const cards = await PaymentCardModel.find({
        userId: getUserObjectId(user),
        status: "active",
    })
        .sort({
        isDefault: -1,
        createdAt: -1,
    })
        .exec();
    return cards.map((card) => toPaymentCardDto(card));
}
export async function createPaymentCard(input, user, audit) {
    assertAuthenticatedUser(user);
    assertCardMetadata(input);
    const userId = getUserObjectId(user);
    const provider = normalizeProvider(input.provider);
    const providerCardToken = normalizeString(input.providerCardToken);
    const tokenFingerprint = hashValue(`${user.id}:${provider}:${providerCardToken}`);
    const shouldBeDefault = input.makeDefault ||
        (await PaymentCardModel.countDocuments({
            userId,
            status: "active",
        }).exec()) === 0;
    try {
        const card = await PaymentCardModel.create({
            userId,
            provider,
            providerCardToken,
            tokenFingerprint,
            brand: normalizeBrand(input.brand),
            last4: input.last4,
            holderName: normalizeString(input.holderName).toUpperCase(),
            expiryMonth: input.expiryMonth,
            expiryYear: input.expiryYear,
            isDefault: shouldBeDefault,
            status: "active",
            consentAcceptedAt: new Date(),
            privacyPolicyVersion: PRIVACY_POLICY_VERSION,
            addedIpHash: audit.ipAddress ? hashValue(audit.ipAddress) : "",
            userAgent: normalizeString(audit.userAgent).slice(0, 240),
        });
        if (shouldBeDefault) {
            await ensureSingleDefault(userId, card._id);
        }
        return toPaymentCardDto(card);
    }
    catch (error) {
        if (error &&
            typeof error === "object" &&
            "code" in error &&
            error.code === 11000) {
            throw new AppError("This card is already linked to your account", 409);
        }
        throw error;
    }
}
export async function setDefaultPaymentCard(cardId, user) {
    assertAuthenticatedUser(user);
    assertObjectId(cardId, "Card id");
    const userId = getUserObjectId(user);
    const card = await PaymentCardModel.findOne({
        _id: new Types.ObjectId(cardId),
        userId,
        status: "active",
    }).exec();
    if (!card) {
        throw new AppError("Card not found", 404);
    }
    card.isDefault = true;
    await card.save();
    await ensureSingleDefault(userId, card._id);
    return toPaymentCardDto(card);
}
export async function deletePaymentCard(cardId, user) {
    assertAuthenticatedUser(user);
    assertObjectId(cardId, "Card id");
    const userId = getUserObjectId(user);
    const card = await PaymentCardModel.findOneAndDelete({
        _id: new Types.ObjectId(cardId),
        userId,
    }).exec();
    if (!card) {
        throw new AppError("Card not found", 404);
    }
    await promoteNewestDefault(userId);
    return {
        id: card.id,
    };
}
