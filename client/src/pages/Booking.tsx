import { useEffect, useRef, useState, type CSSProperties } from "react"
import { Link } from "react-router-dom"
import { CalendarDays, Check, MapPin, ShieldCheck } from "lucide-react"
import {
  BookingFrame,
  BookingHeroTitle,
  BookingTopDock,
} from "../components/ui/BookingFrame"
import {
  BookingAssistantCard,
  BookingSearchBar,
  BookingVehicleShowcase,
} from "../components/ui/BookingVehicleShowcase"
import {
  BookingSummaryPanel,
  type BookingSummarySection,
} from "../components/ui/BookingSummaryPanel"
import { FormMessage } from "../components/ui/FormControls"
import VehicleFilterSelect from "../components/ui/VehicleFilterSelect"
import {
  formatUsd,
  getAddonQuantity,
  getAddonUnitLabel,
  useBookingPage,
} from "../hooks/useBookingPage"

function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ")
}

const darkSelectButtonClassName = "!rounded-[16px] !border-white/10 !bg-black-200 !px-4 !text-white !shadow-[inset_0_1px_0_rgba(255,255,255,0.03)] hover:!border-white/20"

export default function Booking() {
  const booking = useBookingPage()
  const leftColumnRef = useRef<HTMLDivElement | null>(null)
  const [summaryHeight, setSummaryHeight] = useState<number | null>(null)
  const {
    activeCategory,
    activePriceLabel,
    activePromoResult,
    bookingState,
    categoryOptions,
    copy,
    dropoffDateLabel,
    dropoffLocation,
    dropoffMinValue,
    estimatedTotal,
    form,
    fleetAvailabilityState,
    handleAddonToggle,
    handleApplyPromo,
    handleCategoryChange,
    handleDropoffDateChange,
    handleDropoffLocationChange,
    handleFullNameChange,
    handlePickupDateChange,
    handlePickupLocationChange,
    handlePromoCodeChange,
    handleRemovePromo,
    handleSuggestedVehicle,
    handleSubmit,
    handleVehicleChange,
    hasCompleteDateRange,
    hasNoAvailableVehiclesForDates,
    hasOperationsError,
    isAuthenticated,
    isSubmitting,
    locale,
    locationOptions,
    logout,
    operationsState,
    pickupDateLabel,
    pickupDateTitle,
    pickupLocation,
    priceLines,
    progressLabel,
    progressPercent,
    progressValue,
    promoDiscountEstimate,
    promoState,
    rentalDays,
    rentalDaysLabel,
    selectedAddons,
    selectedVehicle,
    selectedVehicleUnavailableForSelectedDates,
    selectedVehicleUnavailableWindowLabels,
    todayValue,
    user,
    vehicleImage,
    vehicleOptions,
    vehicleSwapKey,
    vehiclesState,
  } = booking
  const summaryPanelStyle: CSSProperties | undefined = summaryHeight
    ? { height: `${summaryHeight}px` }
    : undefined

  useEffect(() => {
    const node = leftColumnRef.current

    if (!node) {
      return undefined
    }

    const observedNode = node
    const mediaQuery = window.matchMedia("(min-width: 1280px)")
    let frameId = 0

    function updateSummaryHeight() {
      window.cancelAnimationFrame(frameId)
      frameId = window.requestAnimationFrame(() => {
        if (!mediaQuery.matches) {
          setSummaryHeight(null)
          return
        }

        setSummaryHeight(Math.round(observedNode.getBoundingClientRect().height))
      })
    }

    const observer = new ResizeObserver(updateSummaryHeight)

    observer.observe(observedNode)
    window.addEventListener("resize", updateSummaryHeight)
    mediaQuery.addEventListener("change", updateSummaryHeight)
    updateSummaryHeight()

    return () => {
      window.cancelAnimationFrame(frameId)
      observer.disconnect()
      window.removeEventListener("resize", updateSummaryHeight)
      mediaQuery.removeEventListener("change", updateSummaryHeight)
    }
  }, [])

  const summarySections: BookingSummarySection[] = [
    {
      id: "station",
      icon: <MapPin size={15} />,
      eyebrow: copy.sections.station,
      title: pickupLocation?.name || copy.fields.pickupLocation,
      description: pickupLocation
        ? [pickupLocation.city, pickupLocation.address].filter(Boolean).join(", ")
        : undefined,
      chips: pickupLocation
        ? [
            pickupLocation.city || copy.locationFallback,
            pickupLocation.deliveryFeeUsd ? formatUsd(pickupLocation.deliveryFeeUsd) : copy.summary.included,
          ]
        : [],
      content: (
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          <VehicleFilterSelect
            label={copy.fields.pickupLocation}
            value={form.pickupLocationSlug}
            options={locationOptions}
            displayValue={pickupLocation?.name || copy.fields.pickupLocation}
            onChange={handlePickupLocationChange}
            appearance="field"
            buttonClassName={darkSelectButtonClassName}
          />
          <VehicleFilterSelect
            label={copy.fields.dropoffLocation}
            value={form.dropoffLocationSlug}
            options={locationOptions}
            displayValue={dropoffLocation?.name || copy.fields.dropoffLocation}
            onChange={handleDropoffLocationChange}
            appearance="field"
            buttonClassName={darkSelectButtonClassName}
          />
        </div>
      ),
    },
    {
      id: "dates",
      icon: <CalendarDays size={15} />,
      eyebrow: copy.sections.dates,
      title: pickupDateTitle,
      chips: [pickupDateLabel, dropoffDateLabel],
      content: (
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          <VehicleFilterSelect
            label={copy.fields.pickupDate}
            value={form.pickupDate}
            displayValue={pickupDateLabel}
            onChange={handlePickupDateChange}
            variant="date"
            appearance="field"
            min={todayValue}
            required
            buttonClassName={darkSelectButtonClassName}
          />
          <VehicleFilterSelect
            label={copy.fields.dropoffDate}
            value={form.dropoffDate}
            displayValue={dropoffDateLabel}
            onChange={handleDropoffDateChange}
            variant="date"
            appearance="field"
            min={dropoffMinValue}
            required
            buttonClassName={darkSelectButtonClassName}
          />
        </div>
      ),
    },
    {
      id: "safe",
      icon: <ShieldCheck size={15} />,
      eyebrow: copy.sections.safe,
      title: `${copy.summary.selectedAddons}: ${selectedAddons.length}`,
      description: copy.promoHint,
      content: (
        <div className="grid gap-3">
          {operationsState.status === "loading" ? <FormMessage>{copy.loadingOperations}</FormMessage> : null}
          {operationsState.status === "success" && !operationsState.addons.length ? (
            <FormMessage>{copy.noAddons}</FormMessage>
          ) : null}
          {operationsState.status === "success" && operationsState.addons.length ? (
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              {operationsState.addons.map((addon) => {
                const checked = form.addonCodes.includes(addon.code)
                const quantity = getAddonQuantity(addon, rentalDays)
                const priceLabel =
                  addon.unit === "fixed"
                    ? formatUsd(addon.amountUsd)
                    : `${formatUsd(addon.amountUsd)}/${getAddonUnitLabel(addon, locale)}`

                return (
                  <button
                    key={addon.code}
                    type="button"
                    aria-pressed={checked}
                    onClick={() => handleAddonToggle(addon.code)}
                    className={cx(
                      "rounded-[15px] border bg-black-200 p-2.5 text-left transition-colors duration-200",
                      checked ? "border-primary bg-primary/10" : "border-white/10 hover:border-white/25",
                    )}
                  >
                    <span className="flex items-start justify-between gap-2">
                      <span className="min-w-0">
                        <span className="block truncate text-[12px] font-semibold leading-[1.2] tracking-[-0.02em] text-white">
                          {addon.name}
                        </span>
                        <span className="mt-1 block text-[10px] font-semibold leading-[1.3] text-grey-100">
                          {priceLabel}
                          {checked ? ` · x${quantity}` : ""}
                        </span>
                      </span>
                      <span
                        className={cx(
                          "grid h-6 w-6 shrink-0 place-items-center rounded-full border",
                          checked ? "border-primary bg-primary text-black-50" : "border-white/10 text-grey-100",
                        )}
                      >
                        {checked ? <Check size={13} /> : null}
                      </span>
                    </span>
                  </button>
                )
              })}
            </div>
          ) : null}

          <div className="grid gap-2">
            <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto] lg:grid-cols-1 xl:grid-cols-[minmax(0,1fr)_auto]">
              <label className="block">
                <span className="sr-only">{copy.fields.promoCode}</span>
                <input
                  value={form.promoCode}
                  onChange={(event) => handlePromoCodeChange(event.target.value)}
                  placeholder={copy.placeholders.promoCode}
                  autoComplete="off"
                  spellCheck={false}
                  className="h-12 w-full rounded-[16px] border border-white/10 bg-black-200 px-4 text-[13px] font-semibold tracking-[0.08em] text-white outline-none placeholder:text-grey-100 focus:border-primary/55"
                />
              </label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleApplyPromo}
                  disabled={promoState.status === "checking" || !form.promoCode.trim()}
                  className="h-12 flex-1 rounded-[16px] bg-primary px-4 text-[12px] font-semibold uppercase tracking-[0.06em] text-black-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {promoState.status === "checking" ? copy.checkingPromo : copy.applyPromo}
                </button>
                {form.promoCode ? (
                  <button
                    type="button"
                    onClick={handleRemovePromo}
                    className="h-12 rounded-[16px] border border-white/10 px-4 text-[12px] font-semibold text-grey-50 transition-colors duration-200 hover:border-white/25 hover:text-white"
                  >
                    {copy.removePromo}
                  </button>
                ) : null}
              </div>
            </div>

            {promoState.status === "success" && activePromoResult ? (
              <FormMessage tone="success">
                {copy.promoApplied}: {activePromoResult.offer?.promoCode} · {formatUsd(promoDiscountEstimate)}
              </FormMessage>
            ) : null}

            {promoState.status === "error" ? (
              <FormMessage tone="error">{promoState.message}</FormMessage>
            ) : null}
          </div>
        </div>
      ),
    },
  ]

  return (
    <BookingFrame>
      <form onSubmit={handleSubmit} className="grid gap-7">
        <BookingTopDock
          locationLabel={`${copy.locationPrefix} ${pickupLocation?.name || copy.fields.pickupLocation}`}
          locationValue={form.pickupLocationSlug}
          locationOptions={locationOptions}
          onLocationChange={(locationSlug) => {
            handlePickupLocationChange(locationSlug)
            handleDropoffLocationChange(locationSlug)
          }}
          activeModeLabel={copy.activeMode}
          userName={user?.fullName}
          userEmail={user?.email}
          onLogout={isAuthenticated ? () => void logout() : undefined}
        />

        <main className="grid gap-7 xl:grid-cols-[minmax(0,1fr)_420px] xl:items-stretch">
          <div ref={leftColumnRef} className="grid h-fit gap-5">
            <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_440px] lg:items-start">
              <BookingHeroTitle
                title={copy.title}
                strong={copy.titleStrong}
                description={copy.description}
              />
              <BookingSearchBar
                value={selectedVehicle?.name || copy.selectedVehicleFallback}
                selectLabel={copy.fields.vehicle}
                vehicleValue={form.vehicleSlug}
                vehicleOptions={vehicleOptions}
                emptyMessage={copy.noAvailableVehiclesForDates}
                onVehicleChange={handleVehicleChange}
                disabled={vehiclesState.status !== "success"}
                categories={categoryOptions}
                activeCategory={activeCategory}
                onCategoryChange={handleCategoryChange}
              />
            </div>

            <div className="grid gap-5">
              <BookingVehicleShowcase
                vehicle={selectedVehicle}
                imageSrc={vehicleImage.src}
                imageAlt={vehicleImage.alt}
                priceLabel={activePriceLabel}
                rentalDaysLabel={rentalDaysLabel}
                selectedAddonsCount={selectedAddons.length}
                animationKey={vehicleSwapKey}
                onLike={() => handleSuggestedVehicle(1)}
                onDislike={() => handleSuggestedVehicle(-1)}
                metricLabels={copy.metrics}
                unavailableDatesLabel={copy.unavailableDatesLabel}
                unavailableWindowLabels={selectedVehicleUnavailableWindowLabels}
              />

              <BookingAssistantCard
                prompt={copy.assistantPrompt}
                inputLabel={copy.fields.fullName}
                value={form.fullName}
                placeholder={copy.placeholders.fullName}
                onChange={handleFullNameChange}
              />
            </div>
          </div>

          <BookingSummaryPanel
            title={copy.summaryTitle}
            sections={summarySections}
            priceLines={priceLines}
            totalLabel={copy.summary.total}
            totalValue={formatUsd(estimatedTotal)}
            progressLabel={progressLabel}
            progressPercent={progressPercent}
            progressValue={progressValue}
            isSubmitting={isSubmitting}
            disabled={
              isSubmitting ||
              vehiclesState.status !== "success" ||
              operationsState.status !== "success" ||
              hasNoAvailableVehiclesForDates ||
              selectedVehicleUnavailableForSelectedDates
            }
            style={summaryPanelStyle}
          >
            <div className="grid gap-3">
              {vehiclesState.status === "error" ? (
                <FormMessage tone="error">{copy.loadVehiclesError}</FormMessage>
              ) : null}

              {hasOperationsError ? (
                <FormMessage tone="error">{copy.loadOperationsError}</FormMessage>
              ) : null}

              {hasCompleteDateRange && fleetAvailabilityState.status === "loading" ? (
                <FormMessage>{copy.availabilityFilterLoading}</FormMessage>
              ) : null}

              {hasNoAvailableVehiclesForDates || selectedVehicleUnavailableForSelectedDates ? (
                <FormMessage tone="error">{copy.noAvailableVehiclesForDates}</FormMessage>
              ) : null}

              {bookingState.status === "success" ? (
                <FormMessage tone="success">{bookingState.message}</FormMessage>
              ) : null}

              {bookingState.status === "error" ? (
                <FormMessage tone="error">{bookingState.message}</FormMessage>
              ) : null}

              <p className="text-[11px] font-medium leading-[1.5] tracking-[-0.01em] text-grey-100">
                {copy.privacyPrefix}
                <Link
                  to="/privacy-policy"
                  className="text-white underline decoration-primary decoration-2 underline-offset-4"
                >
                  {copy.privacyLabel}
                </Link>
                {copy.privacySuffix}
              </p>
            </div>
          </BookingSummaryPanel>
        </main>
      </form>
    </BookingFrame>
  )
}
