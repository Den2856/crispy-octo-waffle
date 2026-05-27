export type PlatformServiceCategory =
  | "rental"
  | "chauffeur"
  | "transfer"
  | "event"
  | "corporate"

export type PlatformServicePreview = {
  slug: string
  category: PlatformServiceCategory
  title: string
  excerpt: string
  image: string
  imageAlt: string
  iconKey: string
  benefits: string[]
  priceFromUsd: number
  leadTimeHours: number
  isFeatured: boolean
}

export type PlatformService = PlatformServicePreview & {
  description: string[]
  relatedVehicleSlugs: string[]
  ctaLabel: string
  relatedServices: PlatformServicePreview[]
}
