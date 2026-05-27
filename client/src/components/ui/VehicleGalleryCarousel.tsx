import { useEffect, useState } from "react"
import useEmblaCarousel from "embla-carousel-react"
import { VehicleHighlightsRow } from "../ui/UiLib"

type VehicleGalleryCarouselProps = {
  images: Array<{
    src: string
    alt: string
  }>
  highlights: string[]
}

function CarouselArrow({ direction, onClick, }: {  direction: "prev" | "next", onClick: () => void }) {

  return (
    <button
      type="button"
      onClick={onClick}
      className={`absolute top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-dark/50 text-white backdrop-blur-sm transition-colors duration-300 hover:bg-white/18 ${direction === "prev" ? "left-4" : "right-4"}`}
      aria-label={direction === "prev" ? "Previous slide" : "Next slide"}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="h-4 w-4"
        fill="none"
      >
        <path
          d={direction === "prev" ? "M14.5 5L8 11.5L14.5 18" : "M9.5 5L16 11.5L9.5 18"}
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  )
}

export default function VehicleGalleryCarousel({ images, highlights, }: VehicleGalleryCarouselProps) {
  
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true })
  const [selectedIndex, setSelectedIndex] = useState(0)

  useEffect(() => {
    if (!emblaApi) {
      return
    }

    const onSelect = () => setSelectedIndex(emblaApi.selectedScrollSnap())

    onSelect()
    emblaApi.on("select", onSelect)
    emblaApi.on("reInit", onSelect)

    return () => {
      emblaApi.off("select", onSelect)
      emblaApi.off("reInit", onSelect)
    }
  }, [emblaApi])

  return (
    <div className="relative h-[324px] w-full overflow-hidden md:h-[600px] lg:h-auto lg:max-h-[600px] lg:aspect-[1.08/1]">
      <VehicleHighlightsRow
        highlights={highlights}
        className="absolute z-20"
      />

      <div ref={emblaRef} className="h-full overflow-hidden">
        <div className="flex h-full">
          {images.map((image) => (
            <div key={image.src} className="h-full min-w-0 shrink-0 grow-0 basis-full">
              <img
                src={image.src}
                alt={image.alt}
                className="h-full w-full object-contain"
              />
            </div>
          ))}
        </div>
      </div>

      {images.length > 1 ? (
        <>
          <CarouselArrow direction="prev" onClick={() => emblaApi?.scrollPrev()} />
          <CarouselArrow direction="next" onClick={() => emblaApi?.scrollNext()} />

          <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2">
            {images.map((image, index) => (
              <button
                key={image.src}
                type="button"
                onClick={() => emblaApi?.scrollTo(index)}
                aria-label={`Go to slide ${index + 1}`}
                className={`h-2 w-2 rounded-full transition-colors duration-300 ${selectedIndex === index ? "bg-white" : "bg-white/35"}`}
              />
            ))}
          </div>
        </>
      ) : null}
    </div>
  )
}
