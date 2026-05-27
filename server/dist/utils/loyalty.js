export const loyaltyTiers = ["none", "silver", "gold", "platinum", "black"];
const loyaltyConfigByTier = {
    none: {
        tier: "none",
        label: "No Card",
        minSpentUsd: 0,
        minOrders: 0,
        discountRate: 0,
    },
    silver: {
        tier: "silver",
        label: "Silver Card",
        minSpentUsd: 2000,
        minOrders: 1,
        discountRate: 0.05,
    },
    gold: {
        tier: "gold",
        label: "Gold Card",
        minSpentUsd: 10_000,
        minOrders: 1,
        discountRate: 0.1,
    },
    platinum: {
        tier: "platinum",
        label: "Platinum Card",
        minSpentUsd: 25_000,
        minOrders: 1,
        discountRate: 0.15,
    },
    black: {
        tier: "black",
        label: "Black Card",
        minSpentUsd: 50_000,
        minOrders: 1,
        discountRate: 0.2,
    },
};
export function getLoyaltyConfig(tier) {
    return loyaltyConfigByTier[tier];
}
export function getLoyaltyLabel(tier) {
    return loyaltyConfigByTier[tier].label;
}
export function getLoyaltyDiscountRate(tier) {
    return loyaltyConfigByTier[tier].discountRate;
}
export function getLoyaltyTier(orderCount, totalSpentUsd) {
    if (orderCount <= 0 || totalSpentUsd <= 0) {
        return "none";
    }
    const tiersDescending = ["black", "platinum", "gold", "silver"];
    for (const tier of tiersDescending) {
        const config = loyaltyConfigByTier[tier];
        if (orderCount >= config.minOrders && totalSpentUsd >= config.minSpentUsd) {
            return tier;
        }
    }
    return "none";
}
export function getNextLoyaltyTier(tier) {
    const tierOrder = ["none", "silver", "gold", "platinum", "black"];
    const currentIndex = tierOrder.indexOf(tier);
    if (currentIndex === -1 || currentIndex === tierOrder.length - 1) {
        return null;
    }
    return tierOrder[currentIndex + 1];
}
export function calculateDiscountedRate(baseDailyRateUsd, tier) {
    const discountRate = getLoyaltyDiscountRate(tier);
    return Math.max(0, Math.round(baseDailyRateUsd * (1 - discountRate)));
}
export function calculateBookingSavings(baseDailyRateUsd, discountedDailyRateUsd, rentalDays) {
    return Math.max(0, (baseDailyRateUsd - discountedDailyRateUsd) * rentalDays);
}
export function getMaskedLoyaltyCardNumber(seed) {
    const normalized = seed.replace(/[^a-fA-F0-9]/g, "").toUpperCase().padStart(16, "0").slice(-16);
    const groups = normalized.match(/.{1,4}/g) || ["0000", "0000", "0000", "0000"];
    return groups.join(" ");
}
