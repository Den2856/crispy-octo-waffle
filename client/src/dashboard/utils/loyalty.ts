import type { LoyaltyTier } from "../../types/booking"

import { formatCurrencyAmount } from "../../utils/currency"

export function formatUsd(amount: number) {
  return formatCurrencyAmount(amount)
}

export function getLoyaltyLabel(loyaltyTier: LoyaltyTier) {
  const labels: Record<LoyaltyTier, string> = {
    none: "No Card",
    silver: "Silver Card",
    gold: "Gold Card",
    platinum: "Platinum Card",
    black: "Black Card",
  }

  return labels[loyaltyTier]
}

export function formatDiscountRate(discountRate: number) {
  return `${Math.round(discountRate * 100)}%`
}

export function getLoyaltyCardTheme(loyaltyTier: LoyaltyTier) {
  const themes: Record<
    LoyaltyTier,
    {
      gradient: string
      accent: string
      muted: string
      border: string
      chipBg: string
      chipText: string
    }
  > = {
    none: {
      gradient: "linear-gradient(135deg, #CBD5E1 0%, #94A3B8 100%)",
      accent: "#475569",
      muted: "rgba(148, 163, 184, 0.14)",
      border: "rgba(148, 163, 184, 0.24)",
      chipBg: "rgba(255,255,255,0.22)",
      chipText: "#FFFFFF",
    },
    silver: {
      gradient: "linear-gradient(135deg, #94A3B8 0%, #64748B 100%)",
      accent: "#475569",
      muted: "rgba(100, 116, 139, 0.14)",
      border: "rgba(100, 116, 139, 0.24)",
      chipBg: "rgba(255,255,255,0.18)",
      chipText: "#FFFFFF",
    },
    gold: {
      gradient: "linear-gradient(135deg, #F59E0B 0%, #D97706 100%)",
      accent: "#B45309",
      muted: "rgba(245, 158, 11, 0.14)",
      border: "rgba(245, 158, 11, 0.24)",
      chipBg: "rgba(255,255,255,0.2)",
      chipText: "#FFFFFF",
    },
    platinum: {
      gradient: "linear-gradient(135deg, #38BDF8 0%, #6366F1 100%)",
      accent: "#2563EB",
      muted: "rgba(56, 189, 248, 0.14)",
      border: "rgba(56, 189, 248, 0.24)",
      chipBg: "rgba(255,255,255,0.2)",
      chipText: "#FFFFFF",
    },
    black: {
      gradient: "linear-gradient(135deg, #111827 0%, #312E81 100%)",
      accent: "#111827",
      muted: "rgba(17, 24, 39, 0.14)",
      border: "rgba(17, 24, 39, 0.3)",
      chipBg: "rgba(255,255,255,0.14)",
      chipText: "#FFFFFF",
    },
  }

  return themes[loyaltyTier]
}
