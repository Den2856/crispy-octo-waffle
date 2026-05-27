const bookingRateRules = [
    {
        key: "thirty-plus-days",
        minDays: 30,
    },
    {
        key: "seven-to-fourteen-days",
        minDays: 7,
    },
    {
        key: "one-day",
        minDays: 1,
    },
];
function normalizeRates(rates) {
    return rates.filter((rate) => Number.isFinite(rate.amount) && rate.amount > 0);
}
export function getBookingRateForRentalDays(rates, rentalDays) {
    const normalizedRates = normalizeRates(rates);
    const safeRentalDays = Math.max(1, rentalDays);
    for (const rule of bookingRateRules) {
        if (safeRentalDays >= rule.minDays) {
            const rate = normalizedRates.find((item) => item.key === rule.key);
            if (rate) {
                return rate;
            }
        }
    }
    const dailyRate = normalizedRates.find((rate) => rate.unit === "day");
    if (dailyRate) {
        return dailyRate;
    }
    return (normalizedRates.find((rate) => rate.unit === "fixed" &&
        rate.key.toLowerCase().includes("day") &&
        !rate.key.toLowerCase().includes("deposit")) || null);
}
export function getDisplayDailyRateUsd(rates) {
    const normalizedRates = normalizeRates(rates);
    const dailyAmounts = normalizedRates
        .filter((rate) => rate.unit === "day")
        .map((rate) => rate.amount);
    const oneDayRate = normalizedRates.find((rate) => rate.key === "one-day");
    if (oneDayRate) {
        dailyAmounts.push(oneDayRate.amount);
    }
    if (!dailyAmounts.length) {
        return 0;
    }
    return Math.min(...dailyAmounts);
}
export function calculateRentalQuoteFromRates(rates, rentalDays) {
    const safeRentalDays = Math.max(1, rentalDays);
    const rate = getBookingRateForRentalDays(rates, safeRentalDays);
    if (!rate) {
        throw new Error("Vehicle rental rates are not configured");
    }
    return {
        rateKey: rate.key,
        dailyRateUsd: rate.amount,
        rentalDays: safeRentalDays,
        totalAmountUsd: rate.amount * safeRentalDays,
    };
}
