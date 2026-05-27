import { Link } from "react-router-dom"
import type { Locale } from "../../i18n"
import type { NewsArticlePreview } from "../../types/news"
import { formatNewsDate } from "../../utils/news"

type NewsCardProps = {
  article: NewsArticlePreview
  locale: Locale
  imageHeightClassName: string
}

export default function NewsCard({ article, locale, imageHeightClassName, }: NewsCardProps) {
  
  return (
    <Link
      to={`/news/${article.slug}`}
      className="group flex h-full flex-col gap-5"
    >
      <div className={`relative overflow-hidden rounded-[30px] bg-dark ${imageHeightClassName}`}>
        
        <img
          src={article.image}
          alt={article.imageAlt}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          loading="lazy"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[38%]"
          style={{ background: "linear-gradient(to top, rgba(14, 14, 14, 0.88) 0%, rgba(14, 14, 14, 0.48) 38%, rgba(14, 14, 14, 0) 100%)", }}
        />
      </div>

      <div className="flex flex-col gap-2">
        <p className="text-[14px] font-normal leading-[1.5] tracking-[-0.02em] text-grey-100">
          {formatNewsDate(locale, article.date)}
        </p>

        <h3 className="text-[18px] font-medium leading-[1.04] tracking-[-0.04em] text-white">
          {article.title}
        </h3>
      </div>
    </Link>
  )
}
