import { compare, hash } from "bcryptjs";
import { createHash, randomBytes, randomInt } from "crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import type { Request, Response } from "express";
import jwt, { type JwtPayload, type SignOptions } from "jsonwebtoken";
import { env } from "../config/env.js";
import { AppError } from "../middleware/error.middleware.js";
import { BookingModel } from "../models/booking.model.js";
import { UserModel, type UserDocument, type UserRole } from "../models/user.model.js";
import { sendPasswordResetEmail, sendMfaEmail } from "./mailer.service.js";
import type { Locale } from "../types/locale.js";

const AUTH_COOKIE_NAME = "luxerra_access_token";
const SALT_ROUNDS = 12;
const MFA_CODE_TTL_MS = 10 * 60 * 1000;
const AVATAR_PUBLIC_PATH = "/uploads/avatars";
const AVATAR_UPLOAD_DIR = path.resolve(process.cwd(), "uploads", "avatars");
const avatarExtensionsByMimeType: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
};

export type PublicUser = {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  avatarUrl: string;
  role: UserRole;
  mfaEnabled: boolean;
};

export type AdminUserOverviewItem = {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  username: string;
  avatarUrl: string;
  role: UserRole;
  joinedAt: string;
  lastLoginAt: string | null;
  isActive: boolean;
  orderCount: number;
  totalSpentUsd: number;
};

export type AdminUsersDashboard = {
  users: AdminUserOverviewItem[];
  summary: {
    totalUsers: number;
    activeUsers: number;
    adminCount: number;
    bookedUsers: number;
    bookingEvents: number;
    totalRevenueUsd: number;
    newMembersThisMonth: number;
    topRegion: string;
    conversionRate: number;
    estimatedPurchasesUsd: number;
  };
  weeklyActivity: Array<{
    key: string;
    label: string;
    users: number;
    bookings: number;
  }>;
};

type AuthResult = {
  token: string;
  user: PublicUser;
};

type MfaRequiredResult = AuthResult & {
  mfaRequired: true;
};

type RegisterUserInput = {
  fullName: string;
  email: string;
  phone: string;
  password: string;
};

type LoginUserInput = {
  email: string;
  password: string;
  locale?: Locale;
};

type VerifyMfaInput = {
  token: string;
  code: string;
};

type ResendMfaInput = {
  token: string;
  locale?: Locale;
};

type IssueMfaChallengeOptions = {
  allowAuthFallbackOnDeliveryError?: boolean;
};

type ForgotPasswordInput = {
  email: string;
  locale: Locale;
};

type ResetPasswordInput = {
  token: string;
  password: string;
};

function isEmail(value: string): boolean {
  return /\S+@\S+\.\S+/.test(value);
}

function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

function normalizePhone(value: string): string {
  return value.trim();
}

function normalizeFullName(value: string): string {
  return value.trim();
}

function assertFullName(value: string): void {
  if (!value.trim()) {
    throw new AppError("Full name is required", 400);
  }
}

function resolveUserRole(user: { email: string; role?: UserRole | null }): UserRole {
  if (user.role === "admin") {
    return "admin";
  }

  return env.adminEmails.includes(normalizeEmail(user.email)) ? "admin" : "user";
}

function assertPassword(value: string): void {
  if (value.trim().length < 8) {
    throw new AppError("Password must be at least 8 characters long", 400);
  }
}

function getUserId(user: {
  id?: string | null;
  _id?: { toString: () => string } | string | null;
}): string {
  if (typeof user.id === "string" && user.id) {
    return user.id;
  }

  if (typeof user._id === "string" && user._id) {
    return user._id;
  }

  if (user._id && typeof user._id === "object") {
    return user._id.toString();
  }

  throw new AppError("User id is missing", 500);
}

function getDocumentDate(
  document: { get: (field: string) => unknown },
  fieldName: string
): Date {
  const value = document.get(fieldName);
  return value instanceof Date ? value : new Date(String(value || ""));
}

function getOwnerKeyFromUser(user: { id?: string | null; email?: string | null }): string {
  if (typeof user.id === "string" && user.id) {
    return `id:${user.id}`;
  }

  if (user.email) {
    return `email:${normalizeEmail(user.email)}`;
  }

  return "";
}

function getOwnerKeyFromBooking(booking: {
  userId?: { toString: () => string } | string | null;
  email?: string | null;
}): string {
  if (booking.userId) {
    return `id:${booking.userId.toString()}`;
  }

  if (booking.email) {
    return `email:${normalizeEmail(booking.email)}`;
  }

  return "";
}

function buildUsername(user: {
  id?: string | null;
  _id?: { toString: () => string } | string | null;
  fullName?: string | null;
  email?: string | null;
}): string {
  const fullNameSeed = normalizeFullName(user.fullName || "")
    .toLowerCase()
    .replace(/\s+/g, ".");
  const emailSeed = normalizeEmail(user.email || "").split("@")[0] || "";
  const fallbackSeed = `user${getUserId(user).slice(-4)}`;
  const baseSeed = fullNameSeed || emailSeed || fallbackSeed;
  const username = baseSeed
    .replace(/[^a-z0-9.]/g, "")
    .replace(/\.{2,}/g, ".")
    .replace(/^\./, "")
    .replace(/\.$/, "");

  return `@${username || fallbackSeed}`;
}

function buildRecentActivity(
  users: Array<{ get: (field: string) => unknown }>,
  bookings: Array<{ status: string; get: (field: string) => unknown }>
): AdminUsersDashboard["weeklyActivity"] {
  const totalDays = 6;
  const now = new Date();
  const labels = new Intl.DateTimeFormat("en-US", {
    weekday: "narrow",
  });

  const days = Array.from({ length: totalDays }, (_, index) => {
    const date = new Date(now);
    date.setHours(0, 0, 0, 0);
    date.setDate(now.getDate() - (totalDays - index - 1));

    return {
      key: date.toISOString().slice(0, 10),
      label: labels.format(date),
      users: 0,
      bookings: 0,
    };
  });

  const daysMap = new Map(days.map((item) => [item.key, item]));

  for (const user of users) {
    const day = daysMap.get(getDocumentDate(user, "createdAt").toISOString().slice(0, 10));

    if (day) {
      day.users += 1;
    }
  }

  for (const booking of bookings) {
    if (booking.status === "cancelled") {
      continue;
    }

    const day = daysMap.get(getDocumentDate(booking, "createdAt").toISOString().slice(0, 10));

    if (day) {
      day.bookings += 1;
    }
  }

  return days;
}

function buildPublicAssetUrl(assetPath: string): string {
  if (!assetPath) {
    return "";
  }

  if (/^data:/i.test(assetPath) || /^https?:\/\//i.test(assetPath)) {
    return assetPath;
  }

  const normalizedPath = assetPath.startsWith("/") ? assetPath : `/${assetPath}`;
  return `${env.serverUrl.replace(/\/$/, "")}${normalizedPath}`;
}

function toPublicUser(user: {
  id?: string | null;
  _id?: { toString: () => string } | string | null;
  fullName: string;
  email: string;
  phone?: string | null;
  role?: UserRole | null;
  avatarPath?: string | null;
  avatarDataUrl?: string | null;
  mfaEnabled?: boolean;
}): PublicUser {
  return {
    id: getUserId(user),
    fullName: user.fullName,
    email: user.email,
    phone: user.phone || "",
    avatarUrl: buildPublicAssetUrl(user.avatarPath || user.avatarDataUrl || ""),
    role: resolveUserRole(user),
    mfaEnabled: user.mfaEnabled ?? false,
  };
}

function parseAvatarDataUrl(value: string): { buffer: Buffer; extension: string } {
  const trimmedValue = value.trim();

  if (!trimmedValue) {
    throw new AppError("Avatar is required", 400);
  }

  const match = /^data:(image\/(?:png|jpeg|jpg|webp|gif));base64,([\s\S]+)$/i.exec(trimmedValue);

  if (!match) {
    throw new AppError("Avatar format is invalid", 400);
  }

  if (trimmedValue.length > 900_000) {
    throw new AppError("Avatar file is too large", 400);
  }

  const mimeType = match[1].toLowerCase();
  const extension = avatarExtensionsByMimeType[mimeType];
  const buffer = Buffer.from(match[2], "base64");

  if (!extension || buffer.length === 0) {
    throw new AppError("Avatar format is invalid", 400);
  }

  if (buffer.length > 650_000) {
    throw new AppError("Avatar file is too large", 400);
  }

  return {
    buffer,
    extension,
  };
}

async function ensureAvatarUploadDir(): Promise<void> {
  await fs.mkdir(AVATAR_UPLOAD_DIR, { recursive: true });
}

async function saveAvatarFile(userId: string, avatarDataUrl: string): Promise<string> {
  const { buffer, extension } = parseAvatarDataUrl(avatarDataUrl);
  const fileName = `${userId}-${Date.now()}-${randomBytes(6).toString("hex")}.${extension}`;

  await ensureAvatarUploadDir();
  await fs.writeFile(path.join(AVATAR_UPLOAD_DIR, fileName), buffer);

  return `${AVATAR_PUBLIC_PATH}/${fileName}`;
}

async function deleteAvatarFile(avatarPath: string | null | undefined): Promise<void> {
  if (!avatarPath || !avatarPath.startsWith(`${AVATAR_PUBLIC_PATH}/`)) {
    return;
  }

  await fs.rm(path.join(AVATAR_UPLOAD_DIR, path.basename(avatarPath)), {
    force: true,
  });
}

function signAccessToken(userId: string): string {
  const options: SignOptions = {
    expiresIn: env.jwtExpiresIn as SignOptions["expiresIn"],
  };

  return jwt.sign({ sub: userId }, env.jwtSecret, options);
}

function verifyAccessToken(token: string): string | null {
  try {
    const decoded = jwt.verify(token, env.jwtSecret) as JwtPayload | string;

    if (typeof decoded === "string") {
      return null;
    }

    return typeof decoded.sub === "string" ? decoded.sub : null;
  } catch {
    return null;
  }
}

function hashResetToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

function parseCookieHeader(cookieHeader: string | undefined): Record<string, string> {
  if (!cookieHeader) {
    return {};
  }

  return cookieHeader.split(";").reduce<Record<string, string>>((result, part) => {
    const [rawKey, ...rawValue] = part.split("=");
    const key = rawKey?.trim();

    if (!key) {
      return result;
    }

    result[key] = decodeURIComponent(rawValue.join("="));
    return result;
  }, {});
}

function getRequestToken(request: Request): string | null {
  const authorizationHeader = request.headers.authorization;

  if (authorizationHeader?.startsWith("Bearer ")) {
    return authorizationHeader.slice("Bearer ".length).trim();
  }

  const cookies = parseCookieHeader(request.headers.cookie);
  return cookies[AUTH_COOKIE_NAME] || null;
}

async function buildAuthResult(userId: string): Promise<AuthResult> {
  const user = await UserModel.findById(userId).exec();

  if (!user || !user.isActive) {
    throw new AppError("User not found", 404);
  }

  const publicUser = toPublicUser(user);

  return {
    token: signAccessToken(publicUser.id),
    user: publicUser,
  };
}

function createMfaCode(): string {
  return randomInt(100000, 1_000_000).toString();
}

function signMfaToken(userId: string): string {
  return jwt.sign({ sub: userId, mfa: true }, env.jwtSecret, {
    expiresIn: "10m",
  });
}

function getMfaSendErrorMessage(locale: Locale): string {
  return locale === "ru"
    ? "Не удалось отправить код подтверждения. Попробуйте ещё раз."
    : "Unable to send verification code. Please try again.";
}

async function issueMfaChallenge(
  user: UserDocument,
  locale: Locale,
  options: IssueMfaChallengeOptions = {}
): Promise<string | null> {
  const code = createMfaCode();

  user.mfaCodeHash = await hash(code, SALT_ROUNDS);
  user.mfaCodeExpiresAt = new Date(Date.now() + MFA_CODE_TTL_MS);
  await user.save();

  try {
    await sendMfaEmail({
      to: user.email,
      locale,
      fullName: user.fullName,
      code,
    });
  } catch (error) {
    console.error("[MFA] Failed to send OTP email:", error);

    user.mfaCodeHash = null;
    user.mfaCodeExpiresAt = null;

    if (options.allowAuthFallbackOnDeliveryError && env.mfaFailOpenOnEmailFailure) {
      user.mfaEnabled = false;
      await user.save();
      console.warn(
        `[MFA] Email delivery failed for ${user.email}. MFA was disabled and login continued because fail-open mode is enabled.`
      );
      return null;
    }

    await user.save().catch((saveError: unknown) => {
      console.error("[MFA] Failed to clear undelivered OTP:", saveError);
    });

    throw new AppError(getMfaSendErrorMessage(locale), 502);
  }

  return signMfaToken(getUserId(user));
}

export function setAuthCookie(response: Response, token: string): void {
  response.cookie(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: env.jwtCookieSecure,
    maxAge: env.jwtCookieMaxAgeMs,
    path: "/",
  });
}

export function clearAuthCookie(response: Response): void {
  response.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: true,
    sameSite: "lax",
    secure: env.jwtCookieSecure,
    path: "/",
  });
}

export async function registerUser(input: RegisterUserInput): Promise<AuthResult> {
  const fullName = normalizeFullName(input.fullName);
  const email = normalizeEmail(input.email);
  const phone = normalizePhone(input.phone);

  assertFullName(fullName);

  if (!isEmail(email)) {
    throw new AppError("Email is invalid", 400);
  }

  assertPassword(input.password);

  const existingUser = await UserModel.findOne({ email }).exec();

  if (existingUser) {
    throw new AppError("User with this email already exists", 409);
  }

  const user = await UserModel.create({
    fullName,
    email,
    phone,
    role: env.adminEmails.includes(email) ? "admin" : "user",
    passwordHash: await hash(input.password, SALT_ROUNDS),
    lastLoginAt: new Date(),
  });

  const publicUser = toPublicUser(user);

  return {
    token: signAccessToken(publicUser.id),
    user: publicUser,
  };
}

export async function loginUser(input: LoginUserInput): Promise<AuthResult | MfaRequiredResult> {
  const email = normalizeEmail(input.email);

  if (!isEmail(email)) {
    throw new AppError("Email is invalid", 400);
  }

  assertPassword(input.password);

  const user = await UserModel.findOne({ email, isActive: true }).exec();

  if (!user) {
    throw new AppError("Incorrect email or password", 401);
  }

  const isPasswordValid = await compare(input.password, user.passwordHash);

  if (!isPasswordValid) {
    throw new AppError("Incorrect email or password", 401);
  }

  user.lastLoginAt = new Date();

  if (user.mfaEnabled) {
    const tempToken = await issueMfaChallenge(user, input.locale || "en", {
      allowAuthFallbackOnDeliveryError: true,
    });

    if (tempToken) {
      return {
        token: tempToken,
        user: toPublicUser(user),
        mfaRequired: true,
      };
    }

    const publicUser = toPublicUser(user);

    return {
      token: signAccessToken(publicUser.id),
      user: publicUser,
    };
  }

  await user.save();

  const publicUser = toPublicUser(user);

  return {
    token: signAccessToken(publicUser.id),
    user: publicUser,
  };
}

export async function verifyMfa(input: VerifyMfaInput): Promise<AuthResult> {
  let decoded: any;
  try {
    decoded = jwt.verify(input.token, env.jwtSecret);
  } catch (error) {
    throw new AppError("Token is invalid or expired", 401);
  }

  if (!decoded || !decoded.mfa || !decoded.sub) {
    throw new AppError("Invalid MFA token", 401);
  }

  const user = await UserModel.findById(decoded.sub).exec();

  if (!user || !user.isActive) {
    throw new AppError("User not found or inactive", 404);
  }

  if (!user.mfaCodeHash || !user.mfaCodeExpiresAt || user.mfaCodeExpiresAt < new Date()) {
    throw new AppError("MFA code expired or not requested", 400);
  }

  const isCodeValid = await compare(input.code, user.mfaCodeHash);

  if (!isCodeValid) {
    throw new AppError("Invalid MFA code", 400);
  }

  user.mfaCodeHash = null;
  user.mfaCodeExpiresAt = null;
  await user.save();

  const publicUser = toPublicUser(user);

  return {
    token: signAccessToken(publicUser.id),
    user: publicUser,
  };
}

export async function resendMfa(input: ResendMfaInput): Promise<{ tempToken: string }> {
  let decoded: any;
  try {
    decoded = jwt.verify(input.token, env.jwtSecret);
  } catch (error) {
    throw new AppError("Token is invalid or expired", 401);
  }

  if (!decoded || !decoded.mfa || !decoded.sub) {
    throw new AppError("Invalid MFA token", 401);
  }

  const user = await UserModel.findById(decoded.sub).exec();

  if (!user || !user.isActive) {
    throw new AppError("User not found or inactive", 404);
  }

  if (!user.mfaEnabled) {
    throw new AppError("2FA is not enabled", 400);
  }

  const tempToken = await issueMfaChallenge(user, input.locale || "en");

  if (!tempToken) {
    throw new AppError(getMfaSendErrorMessage(input.locale || "en"), 502);
  }

  return {
    tempToken,
  };
}

export async function enableMfa(userId: string): Promise<boolean> {
  const user = await UserModel.findById(userId).exec();
  if (!user) {
    throw new AppError("User not found", 404);
  }
  if (user.mfaEnabled) {
    return true; // already enabled
  }
  user.mfaEnabled = true;
  await user.save();
  return true;
}

export async function requestDisableMfa(
  userId: string,
  locale: Locale
): Promise<void> {
  const user = await UserModel.findById(userId).exec();
  if (!user) {
    throw new AppError("User not found", 404);
  }
  if (!user.mfaEnabled) {
    throw new AppError("2FA is not enabled", 400);
  }

  const otp = createMfaCode();
  user.mfaCodeHash = await hash(otp, SALT_ROUNDS);
  user.mfaCodeExpiresAt = new Date(Date.now() + MFA_CODE_TTL_MS);
  await user.save();

  // Await intentionally: on the profile page a short delay is acceptable,
  // and surfacing SMTP errors to the client is more useful than silently swallowing them.
  await sendMfaEmail({
    to: user.email,
    locale,
    fullName: user.fullName,
    code: otp,
  });
}

export async function confirmDisableMfa(
  userId: string,
  code: string
): Promise<void> {
  const user = await UserModel.findById(userId).exec();
  if (!user) {
    throw new AppError("User not found", 404);
  }
  if (!user.mfaEnabled) {
    throw new AppError("2FA is not enabled", 400);
  }
  if (!user.mfaCodeHash || !user.mfaCodeExpiresAt || user.mfaCodeExpiresAt < new Date()) {
    throw new AppError("Code expired or not requested", 400);
  }

  const isValid = await compare(code, user.mfaCodeHash);
  if (!isValid) {
    throw new AppError("Invalid code", 400);
  }

  user.mfaEnabled = false;
  user.mfaCodeHash = null;
  user.mfaCodeExpiresAt = null;
  await user.save();
}

export async function getAuthenticatedUser(request: Request): Promise<PublicUser | null> {
  const token = getRequestToken(request);

  if (!token) {
    return null;
  }

  const userId = verifyAccessToken(token);

  if (!userId) {
    return null;
  }

  const user = await UserModel.findOne({
    _id: userId,
    isActive: true,
  }).exec();

  return user ? toPublicUser(user) : null;
}

export async function forgotPassword(input: ForgotPasswordInput): Promise<void> {
  const email = normalizeEmail(input.email);

  if (!isEmail(email)) {
    throw new AppError("Email is invalid", 400);
  }

  const user = await UserModel.findOne({ email, isActive: true }).exec();

  if (!user) {
    return;
  }

  const resetToken = randomBytes(32).toString("hex");

  user.resetPasswordTokenHash = hashResetToken(resetToken);
  user.resetPasswordExpiresAt = new Date(Date.now() + 60 * 60 * 1000);
  await user.save();

  const resetUrl = `${env.clientUrl.replace(/\/$/, "")}/reset-password/${resetToken}`;

  await sendPasswordResetEmail({
    to: user.email,
    locale: input.locale,
    fullName: user.fullName,
    resetUrl,
  });
}

export async function resetPassword(input: ResetPasswordInput): Promise<AuthResult> {
  if (!input.token.trim()) {
    throw new AppError("Reset token is missing", 400);
  }

  assertPassword(input.password);

  const user = await UserModel.findOne({
    resetPasswordTokenHash: hashResetToken(input.token),
    resetPasswordExpiresAt: { $gt: new Date() },
    isActive: true,
  }).exec();

  if (!user) {
    throw new AppError("Reset link is invalid or expired", 400);
  }

  user.passwordHash = await hash(input.password, SALT_ROUNDS);
  user.resetPasswordTokenHash = null;
  user.resetPasswordExpiresAt = null;
  user.lastLoginAt = new Date();
  await user.save();

  return buildAuthResult(getUserId(user));
}

export async function updateUserAvatar(userId: string, avatarDataUrl: string): Promise<PublicUser> {
  if (!avatarDataUrl.trim()) {
    return removeUserAvatar(userId);
  }

  const user = await UserModel.findOne({
    _id: userId,
    isActive: true,
  }).exec();

  if (!user) {
    throw new AppError("User not found", 404);
  }

  const previousAvatarPath = user.avatarPath;
  const nextAvatarPath = await saveAvatarFile(userId, avatarDataUrl);

  user.avatarPath = nextAvatarPath;
  user.avatarDataUrl = null;
  await user.save();
  await deleteAvatarFile(previousAvatarPath);

  return toPublicUser(user);
}

export async function removeUserAvatar(userId: string): Promise<PublicUser> {
  const user = await UserModel.findOne({
    _id: userId,
    isActive: true,
  }).exec();

  if (!user) {
    throw new AppError("User not found", 404);
  }

  const previousAvatarPath = user.avatarPath;

  user.avatarPath = null;
  user.avatarDataUrl = null;
  await user.save();
  await deleteAvatarFile(previousAvatarPath);

  return toPublicUser(user);
}

export async function getAdminUsersDashboard(
  requestUser: PublicUser | null
): Promise<AdminUsersDashboard> {
  if (!requestUser || requestUser.role !== "admin") {
    throw new AppError("Forbidden", requestUser ? 403 : 401);
  }

  const [users, bookings] = await Promise.all([
    UserModel.find({}).sort({ createdAt: -1 }).exec(),
    BookingModel.find({}).sort({ createdAt: -1 }).exec(),
  ]);

  const bookingStatsByOwner = new Map<
    string,
    {
      orderCount: number;
      totalSpentUsd: number;
    }
  >();

  for (const booking of bookings) {
    const ownerKey = getOwnerKeyFromBooking(booking);

    if (!ownerKey) {
      continue;
    }

    const currentStats = bookingStatsByOwner.get(ownerKey) || {
      orderCount: 0,
      totalSpentUsd: 0,
    };

    if (booking.status !== "cancelled") {
      currentStats.orderCount += 1;
      currentStats.totalSpentUsd += booking.totalAmountUsd || 0;
    }

    bookingStatsByOwner.set(ownerKey, currentStats);
  }

  const overviewUsers = users.map((user) => {
    const publicUser = toPublicUser(user);
    const directStats = bookingStatsByOwner.get(getOwnerKeyFromUser({ id: publicUser.id }));
    const emailStats = bookingStatsByOwner.get(getOwnerKeyFromUser({ email: user.email }));
    const orderCount = (directStats?.orderCount || 0) + (emailStats?.orderCount || 0);
    const totalSpentUsd =
      (directStats?.totalSpentUsd || 0) + (emailStats?.totalSpentUsd || 0);

    return {
      id: publicUser.id,
      fullName: publicUser.fullName || "User",
      email: publicUser.email,
      phone: publicUser.phone,
      username: buildUsername(user),
      avatarUrl: publicUser.avatarUrl,
      role: publicUser.role,
      joinedAt: getDocumentDate(user, "createdAt").toISOString(),
      lastLoginAt: user.lastLoginAt ? user.lastLoginAt.toISOString() : null,
      isActive: user.isActive,
      orderCount,
      totalSpentUsd,
    };
  });

  const now = new Date();
  const totalUsers = overviewUsers.length;
  const activeUsers = overviewUsers.filter((user) => user.isActive).length;
  const adminCount = overviewUsers.filter((user) => user.role === "admin").length;
  const bookedUsers = overviewUsers.filter((user) => user.orderCount > 0).length;
  const bookingEvents = bookings.filter((booking) => booking.status !== "cancelled").length;
  const totalRevenueUsd = overviewUsers.reduce(
    (total, user) => total + user.totalSpentUsd,
    0
  );
  const newMembersThisMonth = overviewUsers.filter((user) => {
    const joinedAt = new Date(user.joinedAt);

    return (
      joinedAt.getUTCFullYear() === now.getUTCFullYear() &&
      joinedAt.getUTCMonth() === now.getUTCMonth()
    );
  }).length;

  return {
    users: overviewUsers,
    summary: {
      totalUsers,
      activeUsers,
      adminCount,
      bookedUsers,
      bookingEvents,
      totalRevenueUsd,
      newMembersThisMonth,
      topRegion: "Global",
      conversionRate: totalUsers > 0 ? Math.round((bookedUsers / totalUsers) * 100) : 0,
      estimatedPurchasesUsd: totalRevenueUsd,
    },
    weeklyActivity: buildRecentActivity(users, bookings),
  };
}
