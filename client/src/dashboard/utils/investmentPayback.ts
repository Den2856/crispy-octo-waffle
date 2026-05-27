export type InvestmentAssumptions = {
  horizonMonths: number
  initialInvestmentRub: number
  monthlyRevenueRub: number
  monthlyOperatingExpensesRub: number
  depreciationMonths: number
  profitTaxRate: number
  monthlyDiscountRate: number
}

export type InvestmentMonth = {
  period: number
  month: string
  initialInvestmentRub: number | null
  revenueRub: number
  operatingExpensesRub: number
  depreciationRub: number
  profitBeforeTaxRub: number
  profitTaxRub: number
  netProfitRub: number
  depreciationAdjustmentRub: number
  netCashFlowRub: number
  discountedNetCashFlowRub: number
  cumulativeDiscountedCashFlowRub: number
}

export type InvestmentPaybackModel = {
  assumptions: InvestmentAssumptions
  months: InvestmentMonth[]
  npvRub: number
  profitabilityIndex: number
  simplePaybackMonths: number
  discountedPaybackMonths: number
  annualRoi: number
  monthlyRoi: number
  annualIrr: number
  monthlyIrr: number
}

export const investmentAssumptions: InvestmentAssumptions = {
  horizonMonths: 48,
  initialInvestmentRub: 535_865,
  monthlyRevenueRub: 300_000,
  monthlyOperatingExpensesRub: 189_347,
  depreciationMonths: 36,
  profitTaxRate: 0.2,
  monthlyDiscountRate: 0.015,
}

const monthNames = [
  "Февраль",
  "Март",
  "Апрель",
  "Май",
  "Июнь",
  "Июль",
  "Август",
  "Сентябрь",
  "Октябрь",
  "Ноябрь",
  "Декабрь",
  "Январь",
]

function calculatePaybackMonths(cashFlows: number[]) {
  let cumulative = 0

  for (let index = 0; index < cashFlows.length; index += 1) {
    const previous = cumulative
    cumulative += cashFlows[index]

    if (index > 0 && cumulative >= 0) {
      return index - 1 + Math.abs(previous) / cashFlows[index]
    }
  }

  return Number.POSITIVE_INFINITY
}

function calculatePeriodicIrr(cashFlows: number[]) {
  function npv(rate: number) {
    return cashFlows.reduce((total, cashFlow, index) => total + cashFlow / Math.pow(1 + rate, index), 0)
  }

  let low = -0.99
  let high = 1
  let lowValue = npv(low)
  let highValue = npv(high)

  while (lowValue * highValue > 0 && high < 100) {
    high *= 2
    highValue = npv(high)
  }

  if (lowValue * highValue > 0) {
    return 0
  }

  for (let step = 0; step < 100; step += 1) {
    const middle = (low + high) / 2
    const middleValue = npv(middle)

    if (Math.abs(middleValue) < 0.0001) {
      return middle
    }

    if (lowValue * middleValue <= 0) {
      high = middle
      highValue = middleValue
    } else {
      low = middle
      lowValue = middleValue
    }
  }

  return (low + high) / 2
}

export function buildInvestmentPaybackModel(
  assumptions: InvestmentAssumptions = investmentAssumptions,
): InvestmentPaybackModel {
  const initialFlow = -assumptions.initialInvestmentRub
  const monthlyDepreciationRub = -assumptions.initialInvestmentRub / assumptions.depreciationMonths
  const months: InvestmentMonth[] = [
    {
      period: 0,
      month: "Старт",
      initialInvestmentRub: initialFlow,
      revenueRub: 0,
      operatingExpensesRub: 0,
      depreciationRub: 0,
      profitBeforeTaxRub: 0,
      profitTaxRub: 0,
      netProfitRub: 0,
      depreciationAdjustmentRub: 0,
      netCashFlowRub: initialFlow,
      discountedNetCashFlowRub: initialFlow,
      cumulativeDiscountedCashFlowRub: initialFlow,
    },
  ]

  let cumulativeDiscountedCashFlowRub = initialFlow

  for (let period = 1; period <= assumptions.horizonMonths; period += 1) {
    const profitBeforeTaxRub =
      assumptions.monthlyRevenueRub - assumptions.monthlyOperatingExpensesRub + monthlyDepreciationRub
    const profitTaxRub = profitBeforeTaxRub > 0 ? -profitBeforeTaxRub * assumptions.profitTaxRate : 0
    const netProfitRub = profitBeforeTaxRub + profitTaxRub
    const depreciationAdjustmentRub = -monthlyDepreciationRub
    const netCashFlowRub = netProfitRub + depreciationAdjustmentRub
    const discountedNetCashFlowRub = netCashFlowRub / Math.pow(1 + assumptions.monthlyDiscountRate, period)

    cumulativeDiscountedCashFlowRub += discountedNetCashFlowRub

    months.push({
      period,
      month: monthNames[(period - 1) % monthNames.length],
      initialInvestmentRub: null,
      revenueRub: assumptions.monthlyRevenueRub,
      operatingExpensesRub: -assumptions.monthlyOperatingExpensesRub,
      depreciationRub: monthlyDepreciationRub,
      profitBeforeTaxRub,
      profitTaxRub,
      netProfitRub,
      depreciationAdjustmentRub,
      netCashFlowRub,
      discountedNetCashFlowRub,
      cumulativeDiscountedCashFlowRub,
    })
  }

  const netCashFlows = months.map((item) => item.netCashFlowRub)
  const discountedCashFlows = months.map((item) => item.discountedNetCashFlowRub)
  const firstYearNetProfitRub = months.slice(1, 13).reduce((total, item) => total + item.netProfitRub, 0)
  const npvRub = months[months.length - 1]?.cumulativeDiscountedCashFlowRub ?? 0
  const monthlyIrr = calculatePeriodicIrr(netCashFlows)
  const monthlyRoi = firstYearNetProfitRub / 12 / assumptions.initialInvestmentRub

  return {
    assumptions,
    months,
    npvRub,
    profitabilityIndex: (npvRub + assumptions.initialInvestmentRub) / assumptions.initialInvestmentRub,
    simplePaybackMonths: calculatePaybackMonths(netCashFlows),
    discountedPaybackMonths: calculatePaybackMonths(discountedCashFlows),
    annualRoi: firstYearNetProfitRub / assumptions.initialInvestmentRub,
    monthlyRoi,
    monthlyIrr,
    annualIrr: Math.pow(1 + monthlyIrr, 12) - 1,
  }
}
