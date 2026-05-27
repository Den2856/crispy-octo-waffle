import { Link } from "react-router-dom"
import { ArrowRight } from "lucide-react"
import Footer from "../components/Footer"
import Header from "../components/Header"
import { useVehicleSelection } from "../context/VehicleSelection"
import { useI18n, type Locale } from "../i18n"
import type { VehicleCard } from "../types/vehicle"
import { useVehicles } from "../hooks/useVehicles"
import { formatCurrencyAmount } from "../utils/currency"

type CompareCopy = {
  title: string
  description: string
  loading: string
  loadError: string
  emptyTitle: string
  emptyDescription: string
  slotLabel: string
  favoritesTitle: string
  favoritesEmpty: string
  clearCompare: string
  book: string
  details: string
  bestChoice: string
  rows: {
    dailyRate: string
    horsepower: string
    acceleration: string
    topSpeed: string
    trunk: string
    drivetrain: string
    deposit: string
    engineType: string
    transmission: string
  }
  units: {
    hp: string
    sec: string
    kmh: string
    liters: string
  }
}

type CompareRow = {
  key: string
  label: string
  values: string[]
  numbers?: number[]
  lowerIsBetter?: boolean
}

const emptyValueLabel = "-"

function toFiniteNumber(value: unknown) {
  const numberValue = Number(value)
  return Number.isFinite(numberValue) ? numberValue : null
}

function formatUsd(amount: number) {
  const numberValue = toFiniteNumber(amount)

  if (numberValue === null) {
    return emptyValueLabel
  }

  return formatCurrencyAmount(numberValue)
}

function formatNumberWithUnit(value: unknown, unit: string) {
  const numberValue = toFiniteNumber(value)
  return numberValue === null ? emptyValueLabel : `${numberValue} ${unit}`
}

function formatAcceleration(value: unknown, copy: CompareCopy) {
  const numberValue = toFiniteNumber(value)
  return numberValue === null ? emptyValueLabel : `${numberValue.toFixed(1).replace(".0", "")} ${copy.units.sec}`
}

function getCompareNumbers(vehicles: VehicleCard[], getValue: (vehicle: VehicleCard) => unknown) {
  const numbers = vehicles.map((vehicle) => toFiniteNumber(getValue(vehicle)))
  return numbers.every((value): value is number => value !== null) ? numbers : undefined
}

function getComparisonVehicles(vehicles: VehicleCard[], compareSlugs: string[]) {
  const selectedVehicles = compareSlugs
    .map((slug) => vehicles.find((vehicle) => vehicle.slug === slug) || null)
    .filter((vehicle): vehicle is VehicleCard => Boolean(vehicle))

  if (selectedVehicles.length >= 2) {
    return selectedVehicles.slice(0, 2)
  }

  return [
    ...selectedVehicles,
    ...vehicles.filter((vehicle) => !selectedVehicles.some((item) => item.slug === vehicle.slug)),
  ].slice(0, 2)
}

function getWinnerIndex(row: CompareRow) {
  if (
    !row.numbers ||
    row.numbers.length < 2 ||
    !row.numbers.every(Number.isFinite) ||
    row.numbers[0] === row.numbers[1]
  ) {
    return -1
  }

  return row.lowerIsBetter
    ? row.numbers[0] < row.numbers[1] ? 0 : 1
    : row.numbers[0] > row.numbers[1] ? 0 : 1
}

function buildCompareRows(vehicles: VehicleCard[], copy: CompareCopy): CompareRow[] {
  return [
    {
      key: "dailyRate",
      label: copy.rows.dailyRate,
      values: vehicles.map((vehicle) => formatUsd(vehicle.dailyPriceUsd)),
      numbers: getCompareNumbers(vehicles, (vehicle) => vehicle.dailyPriceUsd),
      lowerIsBetter: true,
    },
    {
      key: "horsepower",
      label: copy.rows.horsepower,
      values: vehicles.map((vehicle) => formatNumberWithUnit(vehicle.horsepower, copy.units.hp)),
      numbers: getCompareNumbers(vehicles, (vehicle) => vehicle.horsepower),
    },
    {
      key: "acceleration",
      label: copy.rows.acceleration,
      values: vehicles.map((vehicle) => formatAcceleration(vehicle.zeroToHundredSeconds, copy)),
      numbers: getCompareNumbers(vehicles, (vehicle) => vehicle.zeroToHundredSeconds),
      lowerIsBetter: true,
    },
    {
      key: "topSpeed",
      label: copy.rows.topSpeed,
      values: vehicles.map((vehicle) => formatNumberWithUnit(vehicle.topSpeedKph, copy.units.kmh)),
      numbers: getCompareNumbers(vehicles, (vehicle) => vehicle.topSpeedKph),
    },
    {
      key: "trunk",
      label: copy.rows.trunk,
      values: vehicles.map((vehicle) => formatNumberWithUnit(vehicle.trunkVolumeLiters, copy.units.liters)),
      numbers: getCompareNumbers(vehicles, (vehicle) => vehicle.trunkVolumeLiters),
    },
    {
      key: "drivetrain",
      label: copy.rows.drivetrain,
      values: vehicles.map((vehicle) => vehicle.drivetrain || emptyValueLabel),
    },
    {
      key: "deposit",
      label: copy.rows.deposit,
      values: vehicles.map((vehicle) => formatUsd(vehicle.securityDepositUsd)),
      numbers: getCompareNumbers(vehicles, (vehicle) => vehicle.securityDepositUsd),
      lowerIsBetter: true,
    },
    {
      key: "engineType",
      label: copy.rows.engineType,
      values: vehicles.map((vehicle) => vehicle.engineType || emptyValueLabel),
    },
    {
      key: "transmission",
      label: copy.rows.transmission,
      values: vehicles.map((vehicle) => vehicle.transmission || emptyValueLabel),
    },
  ]
}



function CompareVehicleHeader({ vehicle, copy }: { vehicle: VehicleCard; copy: CompareCopy }) {
  return (
    <div className="flex min-h-[360px] flex-col rounded-[28px] bg-dark p-5 text-white md:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[13px] font-medium leading-none text-primary">{vehicle.brand}</p>
          <h2 className="mt-2 text-[30px] font-medium leading-[0.98] tracking-[-0.04em] md:text-[40px]">
            {vehicle.name}
          </h2>
        </div>
        <span className="rounded-full bg-white/10 px-3 py-1 text-[12px] font-medium text-grey-50">
          {vehicle.carType}
        </span>
      </div>

      <div className="relative mt-6 flex min-h-[160px] flex-1 items-center justify-center">
        <img
          src={vehicle.image}
          alt={vehicle.imageAlt}
          className="w-full object-contain"
        />
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        <Link
          to={`/booking?vehicle=${encodeURIComponent(vehicle.slug)}`}
          className="inline-flex h-11 items-center justify-center rounded-full bg-primary px-5 text-[14px] font-semibold text-black-50 transition-colors duration-200 hover:bg-primary/90"
        >
          {copy.book}
        </Link>
        <Link
          to={`/cars/${vehicle.slug}`}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-white/15 px-5 text-[14px] font-semibold text-white transition-colors duration-200 hover:border-white/35"
        >
          {copy.details}
          <ArrowRight size={15} />
        </Link>
      </div>
    </div>
  )
}



export default function CompareModels() {

  const { locale, t } = useI18n()
  const copy = t<CompareCopy>("compare")
  const vehiclesState = useVehicles(locale as Locale)
  const { compareSlugs, } = useVehicleSelection()

  const vehicles = vehiclesState.data
  const comparisonVehicles = getComparisonVehicles(vehicles, compareSlugs)
  const rows = comparisonVehicles.length === 2 ? buildCompareRows(comparisonVehicles, copy) : []


  return (
    <div className="relative min-h-screen bg-black-50">
      <div className="absolute inset-x-0 top-0 z-40">
        <Header />
      </div>

      <main className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-col gap-10 px-5 pb-24 pt-[150px] md:px-10 md:pb-[120px]">
        <section className="grid gap-8 lg:grid-cols-[minmax(0,0.95fr)_minmax(320px,0.55fr)] lg:items-end">
          <div>
            <p className="text-[13px] font-medium uppercase tracking-[0.18em] text-primary">
              Luxerra
            </p>
            <h1 className="mt-4 max-w-[720px] text-[48px] font-medium leading-[0.96] tracking-[-0.05em] text-white md:text-[76px]">
              {copy.title}
            </h1>
            <p className="mt-6 max-w-[640px] text-[17px] font-normal leading-[1.6] tracking-[-0.02em] text-grey-50">
              {copy.description}
            </p>
          </div>
        </section>

        {vehiclesState.status === "loading" ? (
          <p className="text-[18px] leading-[1.5] text-grey-50">{copy.loading}</p>
        ) : null}

        {vehiclesState.status === "error" ? (
          <p className="text-[18px] leading-[1.5] text-grey-50">{copy.loadError}</p>
        ) : null}

        {vehiclesState.status === "success" && comparisonVehicles.length < 2 ? (
          <section className="rounded-[30px] bg-dark p-8 text-white md:p-10">
            <h2 className="text-[34px] font-medium leading-tight tracking-[-0.04em]">
              {copy.emptyTitle}
            </h2>
            <p className="mt-3 max-w-[520px] text-[16px] leading-[1.6] text-grey-100">
              {copy.emptyDescription}
            </p>
          </section>
        ) : null}

        {comparisonVehicles.length === 2 ? (
          <>
            <section className="grid gap-4 lg:grid-cols-2">
              {comparisonVehicles.map((vehicle) => (
                <CompareVehicleHeader key={vehicle.slug} vehicle={vehicle} copy={copy} />
              ))}
            </section>

            <section className="overflow-hidden rounded-[30px] border border-white/10 bg-ink">
              {rows.map((row) => {
                const winnerIndex = getWinnerIndex(row)

                return (
                  <div
                    key={row.key}
                    className="grid gap-0 border-b border-white/10 last:border-b-0 md:grid-cols-[220px_1fr_1fr]"
                  >
                    <div className="bg-black-200 px-5 py-4 text-[13px] font-semibold uppercase tracking-[0.12em] text-grey-100 md:px-6">
                      {row.label}
                    </div>
                    {row.values.map((value, index) => (
                      <div
                        key={`${row.key}-${comparisonVehicles[index].slug}`}
                        className="flex items-center justify-between gap-4 px-5 py-4 text-[17px] font-medium text-white md:px-6"
                      >
                        <span>{value}</span>
                        {winnerIndex === index ? (
                          <span className="rounded-full bg-primary px-3 py-1 text-[11px] font-bold uppercase tracking-[0.08em] text-black-50">
                            {copy.bestChoice}
                          </span>
                        ) : null}
                      </div>
                    ))}
                  </div>
                )
              })}
            </section>
          </>
        ) : null}
      </main>

      <Footer />
    </div>
  )
}
