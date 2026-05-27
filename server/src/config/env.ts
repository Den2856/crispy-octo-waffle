import dotenv from "dotenv";

dotenv.config();

function parseBoolean(value: string | undefined, fallback: boolean): boolean {
  if (value === undefined) {
    return fallback;
  }

  return value === "true";
}

function parseDurationToMs(value: string): number {
  const match = /^(\d+)(ms|s|m|h|d)$/i.exec(value.trim());

  if (!match) {
    return 7 * 24 * 60 * 60 * 1000;
  }

  const amount = Number(match[1]);
  const unit = match[2].toLowerCase();

  const multiplierByUnit: Record<string, number> = {
    ms: 1,
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };

  return amount * (multiplierByUnit[unit] || multiplierByUnit.d);
}

function parseCsvList(value: string | undefined): string[] {
  if (!value) {
    return [];
  }

  return value
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
}

const port = Number(process.env.PORT) || 4031;
const jwtExpiresIn = process.env.JWT_EXPIRES_IN || "7d";
const nodeEnv = process.env.NODE_ENV || "development";

export const env = {
  nodeEnv,
  port,
  clientUrl: process.env.CLIENT_URL || "http://localhost:5173",
  serverUrl: process.env.SERVER_URL || `http://localhost:${port}`,
  mongoUri: process.env.MONGODB_URI || "mongodb://localhost:27017/luxerra",
  jwtSecret: process.env.JWT_SECRET || "luxerra-dev-secret",
  jwtExpiresIn,
  jwtCookieSecure: parseBoolean(process.env.JWT_COOKIE_SECURE, false),
  jwtCookieMaxAgeMs: parseDurationToMs(jwtExpiresIn),
  smtpHost: process.env.SMTP_HOST || "",
  smtpPort: Number(process.env.SMTP_PORT) || 465,
  smtpUser: process.env.SMTP_USER || "",
  smtpPass: process.env.SMTP_PASS || "",
  toEmail: process.env.TO_EMAIL || process.env.SMTP_USER || "",
  adminEmails: parseCsvList(process.env.ADMIN_EMAILS),
  mfaFailOpenOnEmailFailure: parseBoolean(
    process.env.MFA_FAIL_OPEN_ON_EMAIL_FAILURE,
    nodeEnv !== "production"
  ),
} as const;
