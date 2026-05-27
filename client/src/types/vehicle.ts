export type VehicleCard = {
  _id: string
  slug: string
  isFeatured?: boolean
  name: string
  brand: string
  carType: string
  engineType: string
  drivetrain: string
  transmission: string
  image: string
  imageAlt: string
  highlights: string[]
  horsepower: number
  topSpeedKph: number
  zeroToHundredSeconds: number
  trunkVolumeLiters: number
  securityDepositUsd: number
  priceLabel: string
  dailyPriceUsd: number
  gallery: VehicleImage[]
  rates: VehicleRate[]
  unavailableWindows: VehicleUnavailableWindow[]
}

export type VehicleImage = {
  src: string
  alt: string
}

export type VehicleRate = {
  key: string
  label: string
  value: string
  amount: number
  unit: "hour" | "day" | "fixed"
}

export type VehicleUnavailableWindow = {
  id: string
  vehicleSlug: string
  status: "pending" | "confirmed" | "prepared" | "active" | string
  startDate: string
  endDate: string
}

export type VehicleDetail = VehicleCard & {
  detailTitle: string
  description: string
  gallery: VehicleImage[]
  rates: VehicleRate[]
  recommendedVehicles: VehicleCard[]
}
