import { PillLinkButton } from "../ui/UiLib"

function renderLines(value: string) {
  return value.split("\n").map((line, index, lines) => (
    <span key={`${line}-${index}`}>
      {line}
      {index < lines.length - 1 ? <br /> : null}
    </span>
  ))
}

type NewsSectionHeadingProps = {
  title: string
  mobileTitle?: string
  description?: string
  actionLabel?: string
  actionTo?: string
}

export default function NewsSectionHeading({ title, mobileTitle, description, actionLabel, actionTo, }: NewsSectionHeadingProps) {
  
  return (
    <div className="flex w-full flex-col items-start gap-[30px] md:flex-row md:items-center md:justify-between md:gap-[10px]">
      <div className="flex w-full flex-col gap-[15px] md:max-w-[800px] md:flex-1">
        <h2 className="text-left text-[46px] font-medium leading-[0.98] tracking-[-0.05em] text-white md:text-[64px]">
          <span className="md:hidden">{renderLines(mobileTitle || title)}</span>
          <span className="hidden md:block">{renderLines(title)}</span>
        </h2>

        {description ? (
          <p className="max-w-[640px] text-[16px] font-normal leading-[1.6] tracking-[-0.02em] text-grey-100 md:text-[18px]">
            {description}
          </p>
        ) : null}
      </div>

      {actionLabel && actionTo ? (
        <PillLinkButton to={actionTo} label={actionLabel} variant="dark" />
      ) : null}
    </div>
  )
}
