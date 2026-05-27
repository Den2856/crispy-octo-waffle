import { getDatabaseState } from "../config/db.js";
import { NewsModel, type NewsDocument, type NewsRecord } from "../models/news.model.js";
import type { LocalizedString } from "../models/vehicle.model.js";
import type { Locale } from "../types/locale.js";

type NewsSource = NewsDocument | NewsRecord;

export type NewsPreviewDto = {
  slug: string;
  title: string;
  date: string;
  image: string;
  imageAlt: string;
  excerpt: string;
};

export type NewsDto = NewsPreviewDto & {
  paragraphs: string[];
  recommendedArticles: NewsPreviewDto[];
};

type NewsRecommendationProfile = {
  titleTokens: Set<string>;
  excerptTokens: Set<string>;
  weightedTokens: Map<string, number>;
};

const newsStopWords = new Set([
  "the",
  "and",
  "for",
  "with",
  "from",
  "your",
  "into",
  "this",
  "that",
  "will",
  "have",
  "has",
  "are",
  "was",
  "were",
  "our",
  "you",
  "can",
  "new",
  "los",
  "angeles",
  "luxerra",
  "чтобы",
  "когда",
  "если",
  "для",
  "это",
  "как",
  "или",
  "при",
  "под",
  "над",
  "без",
  "что",
  "также",
  "ваш",
  "вашего",
  "вашей",
  "наш",
  "наша",
  "наши",
  "люксерра",
]);

function getLocalizedString(value: LocalizedString, locale: Locale): string {
  return value[locale] || value.en || value.ru;
}

function buildNewsPreviewDto(source: NewsSource, locale: Locale): NewsPreviewDto {
  return {
    slug: source.slug,
    title: getLocalizedString(source.title, locale),
    date: source.publishedAt.toISOString(),
    image: source.image,
    imageAlt: getLocalizedString(source.imageAlt, locale),
    excerpt: getLocalizedString(source.excerpt, locale),
  };
}

function buildNewsDetailDto(
  source: NewsSource,
  locale: Locale,
  recommendedArticles: NewsPreviewDto[],
): NewsDto {
  return {
    ...buildNewsPreviewDto(source, locale),
    paragraphs: source.paragraphs.map((paragraph) => getLocalizedString(paragraph, locale)),
    recommendedArticles,
  };
}

function normalizeToken(token: string): string {
  return token.trim().toLowerCase();
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]+/gu, " ")
    .split(/\s+/)
    .map(normalizeToken)
    .filter((token) => token.length >= 3 && !newsStopWords.has(token));
}

function addTokens(target: Map<string, number>, value: string, weight: number) {
  for (const token of tokenize(value)) {
    target.set(token, (target.get(token) || 0) + weight);
  }
}

function addLocalizedTokens(target: Map<string, number>, value: LocalizedString, weight: number) {
  addTokens(target, value.en, weight);
  addTokens(target, value.ru, weight);
}

function tokenizeLocalized(value: LocalizedString): Set<string> {
  return new Set([...tokenize(value.en), ...tokenize(value.ru)]);
}

function buildNewsRecommendationProfile(source: NewsSource): NewsRecommendationProfile {
  const weightedTokens = new Map<string, number>();

  addLocalizedTokens(weightedTokens, source.title, 5);
  addLocalizedTokens(weightedTokens, source.excerpt, 3);

  for (const paragraph of source.paragraphs) {
    addLocalizedTokens(weightedTokens, paragraph, 1);
  }

  return {
    titleTokens: tokenizeLocalized(source.title),
    excerptTokens: tokenizeLocalized(source.excerpt),
    weightedTokens,
  };
}

function countSetOverlap(left: Set<string>, right: Set<string>): number {
  let overlap = 0;

  for (const token of left) {
    if (right.has(token)) {
      overlap += 1;
    }
  }

  return overlap;
}

function getWeightedOverlapScore(left: Map<string, number>, right: Map<string, number>): number {
  let score = 0;

  for (const [token, weight] of left.entries()) {
    const candidateWeight = right.get(token);

    if (candidateWeight) {
      score += Math.min(weight, candidateWeight);
    }
  }

  return score;
}

function getRecencyScore(leftDate: Date, rightDate: Date): number {
  const diffInDays = Math.abs(leftDate.getTime() - rightDate.getTime()) / (1000 * 60 * 60 * 24);
  return Math.max(0, 8 - diffInDays / 30);
}

function getNewsRecommendationScore(
  source: NewsSource,
  candidate: NewsSource,
  sourceProfile: NewsRecommendationProfile,
  candidateProfile: NewsRecommendationProfile,
): number {
  const weightedOverlap = getWeightedOverlapScore(
    sourceProfile.weightedTokens,
    candidateProfile.weightedTokens,
  );
  const titleOverlap = countSetOverlap(sourceProfile.titleTokens, candidateProfile.titleTokens);
  const excerptOverlap = countSetOverlap(sourceProfile.excerptTokens, candidateProfile.excerptTokens);
  const recencyScore = getRecencyScore(source.publishedAt, candidate.publishedAt);

  return weightedOverlap * 2.2 + titleOverlap * 6 + excerptOverlap * 3 + recencyScore;
}

async function queryNewsArticles(): Promise<NewsSource[]> {
  if (getDatabaseState() !== "connected") {
    return [];
  }

  return NewsModel.find({
    isPublished: true,
  })
    .sort({
      sortOrder: 1,
      publishedAt: -1,
      createdAt: -1,
    })
    .exec();
}

function getRecommendedNewsArticles(
  source: NewsSource,
  articles: NewsSource[],
  locale: Locale,
  limit = 3,
): NewsPreviewDto[] {
  const sourceProfile = buildNewsRecommendationProfile(source);

  return articles
    .filter((candidate) => candidate.slug !== source.slug)
    .map((candidate) => ({
      candidate,
      score: getNewsRecommendationScore(
        source,
        candidate,
        sourceProfile,
        buildNewsRecommendationProfile(candidate),
      ),
    }))
    .sort((left, right) => {
      if (right.score !== left.score) {
        return right.score - left.score;
      }

      const publishedDiff = right.candidate.publishedAt.getTime() - left.candidate.publishedAt.getTime();
      if (publishedDiff !== 0) {
        return publishedDiff;
      }

      return left.candidate.sortOrder - right.candidate.sortOrder;
    })
    .slice(0, limit)
    .map(({ candidate }) => buildNewsPreviewDto(candidate, locale));
}

export async function getNewsArticles(locale: Locale): Promise<NewsPreviewDto[]> {
  const articles = await queryNewsArticles();
  return articles.map((article) => buildNewsPreviewDto(article, locale));
}

export async function getNewsArticleBySlug(
  slug: string,
  locale: Locale
): Promise<NewsDto | null> {
  const normalizedSlug = slug.trim().toLowerCase();

  if (!normalizedSlug) {
    return null;
  }

  const articles = await queryNewsArticles();
  const article = articles.find((item) => item.slug === normalizedSlug);

  if (!article) {
    return null;
  }

  return buildNewsDetailDto(
    article,
    locale,
    getRecommendedNewsArticles(article, articles, locale),
  );
}
