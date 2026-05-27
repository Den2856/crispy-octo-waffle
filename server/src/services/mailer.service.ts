import nodemailer from "nodemailer";
import { env } from "../config/env.js";
import type { Locale } from "../types/locale.js";

type PasswordResetEmailOptions = {
  to: string;
  locale: Locale;
  fullName: string;
  resetUrl: string;
};

type BookingNotificationOptions = {
  locale: Locale;
  fullName: string;
  email: string;
  vehicleName: string;
  pickupDate: Date;
  dropoffDate: Date;
};

const MAIL_SEND_TIMEOUT_MS = 8_000;
const MAIL_RETRY_DELAY_MS = 750;
const MAIL_MAX_ATTEMPTS = 2;

const transporter =
  env.smtpHost && env.smtpUser && env.smtpPass
    ? nodemailer.createTransport({
        host: env.smtpHost,
        port: env.smtpPort,
        secure: env.smtpPort === 465,
        connectionTimeout: 5_000,
        greetingTimeout: 5_000,
        socketTimeout: 8_000,
        auth: {
          user: env.smtpUser,
          pass: env.smtpPass,
        },
      })
    : null;

async function sendMail(options: {
  to: string;
  subject: string;
  text: string;
  html: string;
}): Promise<void> {
  if (!transporter) {
    throw new Error("SMTP is not configured");
  }

  let lastError: unknown = null;

  for (let attempt = 1; attempt <= MAIL_MAX_ATTEMPTS; attempt += 1) {
    try {
      await withTimeout(
        transporter.sendMail({
          from: `"Luxerra" <${env.smtpUser}>`,
          to: options.to,
          subject: options.subject,
          text: options.text,
          html: options.html,
        }),
        MAIL_SEND_TIMEOUT_MS,
      );
      return;
    } catch (error) {
      lastError = error;

      if (attempt < MAIL_MAX_ATTEMPTS) {
        await delay(MAIL_RETRY_DELAY_MS);
      }
    }
  }

  throw lastError instanceof Error ? lastError : new Error("Email delivery failed");
}

function delay(milliseconds: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, milliseconds);
  });
}

async function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  let timeoutId: ReturnType<typeof setTimeout> | null = null;

  try {
    return await Promise.race([
      promise,
      new Promise<T>((_resolve, reject) => {
        timeoutId = setTimeout(() => {
          reject(new Error("Email delivery timeout"));
        }, timeoutMs);
      }),
    ]);
  } finally {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
  }
}

function formatBookingDate(date: Date, locale: Locale): string {
  const language = locale === "ru" ? "ru-RU" : "en-US";

  return new Intl.DateTimeFormat(language, {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}

export async function sendPasswordResetEmail({
  to,
  locale,
  fullName,
  resetUrl,
}: PasswordResetEmailOptions): Promise<void> {
  const isRussian = locale === "ru";
  const safeName = fullName.trim() || (isRussian ? "клиент" : "there");
  const subject = isRussian ? "Сброс пароля Luxerra" : "Reset your Luxerra password";
  const text = isRussian
    ? `Здравствуйте, ${safeName}!\n\nМы получили запрос на сброс пароля в Luxerra.\nПерейдите по ссылке, чтобы задать новый пароль:\n${resetUrl}\n\nЕсли это были не вы, просто проигнорируйте письмо.`
    : `Hello, ${safeName}!\n\nWe received a request to reset your Luxerra password.\nUse the link below to set a new password:\n${resetUrl}\n\nIf you did not request this, you can ignore this email.`;
  const html = isRussian
    ? `<p>Здравствуйте, ${safeName}!</p><p>Мы получили запрос на сброс пароля в Luxerra.</p><p><a href="${resetUrl}">Открыть форму сброса пароля</a></p><p>Если это были не вы, просто проигнорируйте письмо.</p>`
    : `<p>Hello, ${safeName}!</p><p>We received a request to reset your Luxerra password.</p><p><a href="${resetUrl}">Open the password reset form</a></p><p>If you did not request this, you can ignore this email.</p>`;

  await sendMail({
    to,
    subject,
    text,
    html,
  });
}

export async function sendBookingNotificationEmail({
  locale,
  fullName,
  email,
  vehicleName,
  pickupDate,
  dropoffDate,
}: BookingNotificationOptions): Promise<void> {
  const isRussian = locale === "ru";
  const subject = isRussian
    ? `Новая заявка Luxerra: ${vehicleName}`
    : `New Luxerra booking: ${vehicleName}`;
  const pickupLabel = isRussian ? "Получение" : "Pick-up";
  const dropoffLabel = isRussian ? "Возврат" : "Drop-off";
  const customerEmail = email || (isRussian ? "не указан" : "not provided");
  const text = isRussian
    ? `Новая заявка на бронирование.\n\nИмя: ${fullName}\nEmail: ${customerEmail}\nАвтомобиль: ${vehicleName}\n${pickupLabel}: ${formatBookingDate(pickupDate, locale)}\n${dropoffLabel}: ${formatBookingDate(dropoffDate, locale)}`
    : `New booking request.\n\nName: ${fullName}\nEmail: ${customerEmail}\nVehicle: ${vehicleName}\n${pickupLabel}: ${formatBookingDate(pickupDate, locale)}\n${dropoffLabel}: ${formatBookingDate(dropoffDate, locale)}`;
  const html = isRussian
    ? `<p>Новая заявка на бронирование.</p><ul><li><strong>Имя:</strong> ${fullName}</li><li><strong>Email:</strong> ${customerEmail}</li><li><strong>Автомобиль:</strong> ${vehicleName}</li><li><strong>${pickupLabel}:</strong> ${formatBookingDate(pickupDate, locale)}</li><li><strong>${dropoffLabel}:</strong> ${formatBookingDate(dropoffDate, locale)}</li></ul>`
    : `<p>New booking request.</p><ul><li><strong>Name:</strong> ${fullName}</li><li><strong>Email:</strong> ${customerEmail}</li><li><strong>Vehicle:</strong> ${vehicleName}</li><li><strong>${pickupLabel}:</strong> ${formatBookingDate(pickupDate, locale)}</li><li><strong>${dropoffLabel}:</strong> ${formatBookingDate(dropoffDate, locale)}</li></ul>`;

  await sendMail({
    to: env.toEmail,
    subject,
    text,
    html,
  });
}

type MfaEmailOptions = {
  to: string;
  locale: Locale;
  fullName: string;
  code: string;
};

export async function sendMfaEmail({
  to,
  locale,
  fullName,
  code,
}: MfaEmailOptions): Promise<void> {
  const isRussian = locale === "ru";
  const safeName = fullName.trim() || (isRussian ? "клиент" : "there");
  const subject = isRussian ? "Код подтверждения Luxerra" : "Your Luxerra Verification Code";
  
  const text = isRussian
    ? `Здравствуйте, ${safeName}!\n\nВаш код подтверждения для входа в Luxerra:\n\n${code}\n\nКод действителен в течение 10 минут. Если вы не запрашивали этот код, просто проигнорируйте письмо.`
    : `Hello, ${safeName}!\n\nYour verification code for Luxerra is:\n\n${code}\n\nThis code is valid for 10 minutes. If you did not request this, you can safely ignore this email.`;

  const html = isRussian
    ? `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333;">
        <h2 style="color: #c7a153;">Код подтверждения</h2>
        <p>Здравствуйте, ${safeName}!</p>
        <p>Для завершения входа в ваш аккаунт Luxerra, пожалуйста, введите следующий 6-значный код:</p>
        <div style="background-color: #f8f9fa; padding: 20px; text-align: center; border-radius: 8px; margin: 24px 0;">
          <span style="font-size: 32px; font-weight: bold; letter-spacing: 4px; color: #000;">${code}</span>
        </div>
        <p>Код действителен в течение 10 минут.</p>
        <p style="font-size: 14px; color: #666; margin-top: 32px;">Если вы не пытались войти в систему, кто-то другой мог получить доступ к вашему паролю. Рекомендуем немедленно изменить его.</p>
      </div>
    `
    : `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333;">
        <h2 style="color: #c7a153;">Verification Code</h2>
        <p>Hello, ${safeName}!</p>
        <p>To complete your sign in to Luxerra, please enter the following 6-digit code:</p>
        <div style="background-color: #f8f9fa; padding: 20px; text-align: center; border-radius: 8px; margin: 24px 0;">
          <span style="font-size: 32px; font-weight: bold; letter-spacing: 4px; color: #000;">${code}</span>
        </div>
        <p>This code is valid for 10 minutes.</p>
        <p style="font-size: 14px; color: #666; margin-top: 32px;">If you didn't attempt to sign in, someone else may have your password. We recommend changing it immediately.</p>
      </div>
    `;

  await sendMail({
    to,
    subject,
    text,
    html,
  });
}
