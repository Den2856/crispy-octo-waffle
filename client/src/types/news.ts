export type NewsArticlePreview = {
  slug: string
  title: string
  date: string
  image: string
  imageAlt: string
  excerpt: string
}

export type NewsArticle = NewsArticlePreview & {
  paragraphs: string[]
  recommendedArticles: NewsArticlePreview[]
}

export type NewsPageCopy = {
  homeTitle: string
  homeMobileTitle: string
  exploreLabel: string
  listTitle: string
  listMobileTitle: string
  listDescription: string
  backToNewsLabel: string
  recommendedTitle: string
  recommendedMobileTitle: string
  notFoundTitle: string
  notFoundDescription: string
}
