import {
  Badge,
  Box,
  Button,
  Collapse,
  Flex,
  FormControl,
  FormLabel,
  Grid,
  Spinner,
  Text,
  useColorModeValue,
} from "@chakra-ui/react"
import { useEffect, useMemo, useState } from "react"
import {
  createAdminPromoCode,
  deleteAdminPromoCode,
  getAdminPromoCodes,
  updateAdminPromoCode,
} from "../../api/offers"
import { fetchVehicles } from "../../api/vehicles"
import type { AdminPromoCode, AdminPromoCodeInput, OfferApplyScope, OfferAudience, OfferDiscountType } from "../../types/offer"
import type { VehicleCard } from "../../types/vehicle"
import Card from "../components/Card"
import { DashboardCheckbox, DashboardInput, DashboardMultiSelect, DashboardNumberInput, DashboardSelect, DashboardTextarea } from "../components/inputs"
import { formatUsd } from "../utils/loyalty"

type PromoPageState = {
  status: "loading" | "success" | "error"
  data: AdminPromoCode[]
  message: string
}

type PromoTemplateKey = "first_booking" | "weekend" | "returning" | "vip_personal" | "vehicle_drop"

const emptyForm: AdminPromoCodeInput = {
  code: "",
  titleRu: "",
  titleEn: "",
  excerptRu: "",
  excerptEn: "",
  descriptionRu: "",
  descriptionEn: "",
  image: "/hero.png",
  imageAltRu: "",
  imageAltEn: "",
  badgeRu: "",
  badgeEn: "",
  discountType: "percent",
  discountValue: 10,
  applyScope: "all",
  audience: "public",
  vehicleSlugs: [],
  serviceSlugs: [],
  assignedEmails: [],
  minRentalDays: 1,
  minSubtotalUsd: 0,
  maxTotalUses: null,
  maxUsesPerUser: 1,
  termsRu: "",
  termsEn: "",
  startsAt: "2026-01-01",
  endsAt: null,
  isPublished: true,
}

const discountTypeOptions: Array<{ value: OfferDiscountType; label: string }> = [
  { value: "percent", label: "Percent" },
  { value: "fixed", label: "Fixed amount" },
]

const applyScopeOptions: Array<{ value: OfferApplyScope; label: string }> = [
  { value: "all", label: "All bookings" },
  { value: "vehicle", label: "Specific vehicles" },
  { value: "service", label: "Specific services" },
  { value: "category", label: "Category" },
]

const audienceOptions: Array<{ value: OfferAudience; label: string }> = [
  { value: "public", label: "Public" },
  { value: "authenticated", label: "Signed-in users" },
  { value: "first_booking", label: "First booking" },
  { value: "returning", label: "Returning users" },
  { value: "personal", label: "Personal" },
]

const promoTemplateOptions: Array<{ value: PromoTemplateKey; label: string }> = [
  { value: "first_booking", label: "First booking welcome" },
  { value: "weekend", label: "Weekend campaign" },
  { value: "returning", label: "Returning client" },
  { value: "vip_personal", label: "Personal VIP offer" },
  { value: "vehicle_drop", label: "Vehicle-specific launch" },
]

function splitCsv(value: string) {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
}

function joinLocalizedLines(values: Array<{ ru: string; en: string }>, locale: "ru" | "en") {
  return values.map((value) => value[locale]).filter(Boolean).join("\n")
}

function dateInputValue(value: string | null) {
  return value ? value.slice(0, 10) : ""
}

function getDateInputOffset(offsetDays: number) {
  const date = new Date()
  date.setDate(date.getDate() + offsetDays)
  return date.toISOString().slice(0, 10)
}

function getCodeSuffix() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
  return Array.from({ length: 4 }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join("")
}

function getDiscountCopy(discountType: OfferDiscountType, discountValue: number, locale: "ru" | "en") {
  if (discountType === "percent") {
    return locale === "ru" ? `${discountValue}%` : `${discountValue}%`
  }

  return formatUsd(discountValue)
}

function buildTemplateDraft(
  template: PromoTemplateKey,
  discountType: OfferDiscountType,
  discountValue: number,
  vehicleSlugs: string[],
  assignedEmails: string[],
  startsAt: string,
  endsAt: string | null,
): AdminPromoCodeInput {
  const discountRu = getDiscountCopy(discountType, discountValue, "ru")
  const discountEn = getDiscountCopy(discountType, discountValue, "en")
  const suffix = getCodeSuffix()

  const common = {
    ...emptyForm,
    discountType,
    discountValue,
    startsAt,
    endsAt,
    vehicleSlugs,
    assignedEmails,
    image: "/hero.png",
    imageAltRu: "Автомобиль Luxerra",
    imageAltEn: "Luxerra vehicle",
    isPublished: true,
  }

  switch (template) {
    case "weekend":
      return {
        ...common,
        code: `WEEKEND${discountType === "percent" ? discountValue : "VIP"}${suffix}`,
        titleRu: `Weekend-доступ со скидкой ${discountRu}`,
        titleEn: `Weekend access with ${discountEn} off`,
        excerptRu: "Короткая кампания для бронирований на ближайшие выходные.",
        excerptEn: "A short campaign for upcoming weekend bookings.",
        descriptionRu: "Используйте промокод для премиального weekend-маршрута.\nПодходит для быстрых бронирований и ограниченных окон доступности.",
        descriptionEn: "Use this promo code for a premium weekend route.\nBest for quick bookings and limited availability windows.",
        badgeRu: "Weekend",
        badgeEn: "Weekend",
        applyScope: vehicleSlugs.length ? "vehicle" : "all",
        audience: "public",
        minRentalDays: 2,
        minSubtotalUsd: 900,
        maxTotalUses: 40,
        maxUsesPerUser: 1,
        termsRu: "Действует только в указанные даты.\nНе суммируется с другими промокодами.",
        termsEn: "Valid only within the selected dates.\nCannot be combined with other promo codes.",
      }
    case "returning":
      return {
        ...common,
        code: `RETURN${discountType === "percent" ? discountValue : "VIP"}${suffix}`,
        titleRu: `Привилегия для повторной аренды`,
        titleEn: `Returning client privilege`,
        excerptRu: `Скидка ${discountRu} для клиентов, которые уже бронировали Luxerra.`,
        excerptEn: `${discountEn} off for clients who have already booked with Luxerra.`,
        descriptionRu: "Персональное преимущество для следующей поездки.\nПодходит для повторной аренды, трансферов и деловых маршрутов.",
        descriptionEn: "A loyalty advantage for the next drive.\nSuitable for repeat rentals, transfers, and business routes.",
        badgeRu: "Returning",
        badgeEn: "Returning",
        applyScope: vehicleSlugs.length ? "vehicle" : "all",
        audience: "returning",
        minRentalDays: 1,
        minSubtotalUsd: 700,
        maxTotalUses: 80,
        maxUsesPerUser: 1,
        termsRu: "Доступно только клиентам с предыдущим бронированием.\nКоманда Luxerra может запросить подтверждение профиля.",
        termsEn: "Available only to clients with a previous booking.\nLuxerra may request profile confirmation.",
      }
    case "vip_personal":
      return {
        ...common,
        code: `VIP${discountType === "percent" ? discountValue : "LX"}${suffix}`,
        titleRu: `Персональное VIP-предложение`,
        titleEn: `Personal VIP offer`,
        excerptRu: `Индивидуальная скидка ${discountRu} для выбранного клиента.`,
        excerptEn: `A private ${discountEn} offer for a selected client.`,
        descriptionRu: "Промокод закреплен за указанными email.\nИспользуйте его для персонального concierge-предложения или закрытого апгрейда.",
        descriptionEn: "This promo code is assigned to the listed emails.\nUse it for a private concierge offer or closed upgrade.",
        badgeRu: "VIP",
        badgeEn: "VIP",
        applyScope: vehicleSlugs.length ? "vehicle" : "all",
        audience: "personal",
        minRentalDays: 1,
        minSubtotalUsd: 0,
        maxTotalUses: assignedEmails.length || 1,
        maxUsesPerUser: 1,
        termsRu: "Доступно только указанным клиентам.\nПередача промокода третьим лицам не допускается.",
        termsEn: "Available only to assigned clients.\nThe code cannot be transferred to third parties.",
      }
    case "vehicle_drop":
      return {
        ...common,
        code: `DROP${discountType === "percent" ? discountValue : "LX"}${suffix}`,
        titleRu: `Запуск модели со скидкой ${discountRu}`,
        titleEn: `Model launch with ${discountEn} off`,
        excerptRu: "Промокод для продвижения выбранных автомобилей в коллекции.",
        excerptEn: "A promo code for selected vehicles in the collection.",
        descriptionRu: "Используйте для запуска новой модели или заполнения свободных окон в календаре.\nОграничение по автомобилям задается через vehicle slugs.",
        descriptionEn: "Use this for a new model launch or to fill open calendar windows.\nVehicle restrictions are controlled by vehicle slugs.",
        badgeRu: "Model drop",
        badgeEn: "Model drop",
        applyScope: vehicleSlugs.length ? "vehicle" : "all",
        audience: "public",
        minRentalDays: 1,
        minSubtotalUsd: 600,
        maxTotalUses: 30,
        maxUsesPerUser: 1,
        termsRu: "Действует только для выбранных автомобилей.\nСкидка применяется при наличии автомобиля на даты аренды.",
        termsEn: "Valid only for selected vehicles.\nDiscount applies when the vehicle is available for the selected rental dates.",
      }
    default:
      return {
        ...common,
        code: `FIRST${discountType === "percent" ? discountValue : "LX"}${suffix}`,
        titleRu: `Первое бронирование со скидкой ${discountRu}`,
        titleEn: `First booking with ${discountEn} off`,
        excerptRu: "Автоматический welcome-промокод для новых клиентов Luxerra.",
        excerptEn: "An automated welcome promo code for new Luxerra clients.",
        descriptionRu: "Скидка применяется к первому бронированию.\nПодходит для новых клиентов, которые впервые оформляют аренду через Luxerra.",
        descriptionEn: "The discount applies to the first booking.\nBuilt for new clients booking with Luxerra for the first time.",
        badgeRu: "Welcome",
        badgeEn: "Welcome",
        applyScope: vehicleSlugs.length ? "vehicle" : "all",
        audience: "first_booking",
        minRentalDays: 1,
        minSubtotalUsd: 500,
        maxTotalUses: 100,
        maxUsesPerUser: 1,
        termsRu: "Доступно только для первого бронирования.\nНе суммируется с другими промокодами.",
        termsEn: "Available only for the first booking.\nCannot be combined with other promo codes.",
      }
  }
}

function promoToForm(promo: AdminPromoCode): AdminPromoCodeInput {
  return {
    code: promo.promoCode,
    titleRu: promo.localized.title.ru,
    titleEn: promo.localized.title.en,
    excerptRu: promo.localized.excerpt.ru,
    excerptEn: promo.localized.excerpt.en,
    descriptionRu: joinLocalizedLines(promo.localized.description, "ru"),
    descriptionEn: joinLocalizedLines(promo.localized.description, "en"),
    image: promo.image,
    imageAltRu: promo.localized.imageAlt.ru,
    imageAltEn: promo.localized.imageAlt.en,
    badgeRu: promo.localized.badge.ru,
    badgeEn: promo.localized.badge.en,
    discountType: promo.discountType,
    discountValue: promo.discountValue,
    applyScope: promo.applyScope,
    audience: promo.audience,
    vehicleSlugs: promo.vehicleSlugs,
    serviceSlugs: promo.serviceSlugs,
    assignedEmails: promo.assignedEmails,
    minRentalDays: promo.minRentalDays,
    minSubtotalUsd: promo.minSubtotalUsd,
    maxTotalUses: promo.maxTotalUses,
    maxUsesPerUser: promo.maxUsesPerUser,
    termsRu: joinLocalizedLines(promo.localized.terms, "ru"),
    termsEn: joinLocalizedLines(promo.localized.terms, "en"),
    startsAt: dateInputValue(promo.startsAt),
    endsAt: dateInputValue(promo.endsAt),
    isPublished: promo.isPublished,
  }
}

function getDiscountLabel(promo: AdminPromoCode) {
  return promo.discountType === "percent" ? `${promo.discountValue}%` : formatUsd(promo.discountValue)
}

export default function AdminPromoCodesPage() {
  const [state, setState] = useState<PromoPageState>({
    status: "loading",
    data: [],
    message: "",
  })
  const [form, setForm] = useState<AdminPromoCodeInput>(emptyForm)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [savingState, setSavingState] = useState<"idle" | "saving" | "error" | "success">("idle")
  const [savingMessage, setSavingMessage] = useState("")
  const [vehicles, setVehicles] = useState<VehicleCard[]>([])
  const [quickTemplate, setQuickTemplate] = useState<PromoTemplateKey>("first_booking")
  const [quickDiscountType, setQuickDiscountType] = useState<OfferDiscountType>("percent")
  const [quickDiscountValue, setQuickDiscountValue] = useState(15)
  const [quickVehicleSlugs, setQuickVehicleSlugs] = useState<string[]>([])
  const [quickAssignedEmails, setQuickAssignedEmails] = useState("")
  const [quickDurationDays, setQuickDurationDays] = useState(30)
  const [showAdvancedFields, setShowAdvancedFields] = useState(false)

  const textColorPrimary = useColorModeValue("secondaryGray.900", "white")
  const textColorSecondary = useColorModeValue("secondaryGray.600", "secondaryGray.400")
  const borderColor = useColorModeValue("secondaryGray.200", "whiteAlpha.100")
  const mutedSurface = useColorModeValue("secondaryGray.300", "whiteAlpha.50")

  function loadPromoCodes(signal?: AbortSignal) {
    setState({
      status: "loading",
      data: [],
      message: "",
    })

    void getAdminPromoCodes(signal)
      .then((data) => {
        setState({
          status: "success",
          data,
          message: "",
        })
      })
      .catch((error) => {
        if (signal?.aborted) {
          return
        }

        setState({
          status: "error",
          data: [],
          message: error instanceof Error ? error.message : "Failed to load promo codes.",
        })
      })
  }

  useEffect(() => {
    const controller = new AbortController()
    loadPromoCodes(controller.signal)

    void fetchVehicles("en", controller.signal)
      .then((data) => setVehicles(data))
      .catch((error) => {
        if (!controller.signal.aborted) {
          console.warn("Failed to load vehicle options", error)
        }
      })

    return () => controller.abort()
  }, [])

  const summary = useMemo(
    () => ({
      total: state.data.length,
      active: state.data.filter((promo) => promo.isPublished && promo.isActive).length,
      personal: state.data.filter((promo) => promo.audience === "personal").length,
      uses: state.data.reduce((total, promo) => total + promo.usageCount, 0),
    }),
    [state.data],
  )

  const vehicleOptions = useMemo(
    () =>
      vehicles.map((vehicle) => ({
        value: vehicle.slug,
        label: vehicle.name,
        description: `${vehicle.brand} · ${vehicle.carType}`,
      })),
    [vehicles],
  )

  function setTextField(field: keyof AdminPromoCodeInput, value: string) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }))
  }

  function setNumberField(field: keyof AdminPromoCodeInput, value: string) {
    setForm((current) => ({
      ...current,
      [field]: value ? Number(value) : 0,
    }))
  }

  function resetForm() {
    setForm(emptyForm)
    setEditingId(null)
    setSavingState("idle")
    setSavingMessage("")
  }

  function generatePromoDraft() {
    const startsAt = getDateInputOffset(0)
    const endsAt = getDateInputOffset(Math.max(1, quickDurationDays))
    const draft = buildTemplateDraft(
      quickTemplate,
      quickDiscountType,
      quickDiscountValue,
      quickVehicleSlugs,
      splitCsv(quickAssignedEmails),
      startsAt,
      endsAt,
    )

    setForm(draft)
    setEditingId(null)
    setSavingState("idle")
    setSavingMessage("Draft generated. Review the core fields and create the code.")
  }

  async function handleGenerateAndCreate() {
    const startsAt = getDateInputOffset(0)
    const endsAt = getDateInputOffset(Math.max(1, quickDurationDays))
    const draft = buildTemplateDraft(
      quickTemplate,
      quickDiscountType,
      quickDiscountValue,
      quickVehicleSlugs,
      splitCsv(quickAssignedEmails),
      startsAt,
      endsAt,
    )

    setSavingState("saving")
    setSavingMessage("")

    try {
      const saved = await createAdminPromoCode(draft)
      setState((current) => ({
        status: "success",
        message: "",
        data: [saved, ...current.data],
      }))
      setForm(emptyForm)
      setEditingId(null)
      setSavingState("success")
      setSavingMessage(`Created ${saved.promoCode}.`)
    } catch (error) {
      setSavingState("error")
      setSavingMessage(error instanceof Error ? error.message : "Failed to create promo code.")
    }
  }

  async function handleSave() {
    setSavingState("saving")
    setSavingMessage("")

    try {
      const payload = {
        ...form,
        code: form.code.toUpperCase(),
      }

      const saved = editingId
        ? await updateAdminPromoCode(editingId, payload)
        : await createAdminPromoCode(payload)

      setState((current) => ({
        status: "success",
        message: "",
        data: editingId
          ? current.data.map((promo) => (promo.id === saved.id ? saved : promo))
          : [saved, ...current.data],
      }))
      setSavingState("success")
      setSavingMessage(editingId ? "Promo code updated." : "Promo code created.")
      resetForm()
    } catch (error) {
      setSavingState("error")
      setSavingMessage(error instanceof Error ? error.message : "Failed to save promo code.")
    }
  }

  async function handleDelete(promo: AdminPromoCode) {
    if (!window.confirm(`Delete promo code ${promo.promoCode}?`)) {
      return
    }

    await deleteAdminPromoCode(promo.id)
    setState((current) => ({
      ...current,
      data: current.data.filter((item) => item.id !== promo.id),
    }))

    if (editingId === promo.id) {
      resetForm()
    }
  }

  function handleEdit(promo: AdminPromoCode) {
    setForm(promoToForm(promo))
    setEditingId(promo.id)
    setSavingState("idle")
    setSavingMessage("")
  }

  function renderTextInput(label: string, field: keyof AdminPromoCodeInput, placeholder = "") {
    return (
      <FormControl>
        <FormLabel color={textColorSecondary} fontSize="sm">
          {label}
        </FormLabel>
        <DashboardInput
          value={String(form[field] || "")}
          onChange={(event) => setTextField(field, event.target.value)}
          placeholder={placeholder}
        />
      </FormControl>
    )
  }

  function renderCsvInput(label: string, field: "vehicleSlugs" | "serviceSlugs" | "assignedEmails") {
    return (
      <FormControl>
        <FormLabel color={textColorSecondary} fontSize="sm">
          {label}
        </FormLabel>
        <DashboardInput
          value={form[field].join(", ")}
          onChange={(event) =>
            setForm((current) => ({
              ...current,
              [field]: splitCsv(event.target.value),
            }))
          }
        />
      </FormControl>
    )
  }

  function renderVehicleSelect(label: string, value: string[], onChange: (value: string[]) => void) {
    return (
      <FormControl>
        <FormLabel color={textColorSecondary} fontSize="sm">
          {label}
        </FormLabel>
        <DashboardMultiSelect
          value={value}
          onChange={onChange}
          options={vehicleOptions}
          allLabel="All vehicles"
          placeholder={vehicleOptions.length ? "Select vehicles" : "Loading vehicles"}
          isDisabled={!vehicleOptions.length}
        />
      </FormControl>
    )
  }


  function renderNumberInput(label: string, field: keyof AdminPromoCodeInput) {
    return (
      <FormControl>
        <FormLabel color={textColorSecondary} fontSize="sm">
          {label}
        </FormLabel>
        <DashboardNumberInput value={Number(form[field]) || 0} onChange={(value) => setNumberField(field, value)} />
      </FormControl>
    )
  }

  return (
    <Flex direction="column" gap="20px">
      <Card p={{ base: "18px", md: "22px" }}>
        <Text color={textColorPrimary} fontWeight="800" fontSize="2xl" mb="8px">
          Promo Code Control
        </Text>
        <Text color={textColorSecondary} maxW="860px">
          Manage public, first-booking, returning, vehicle-specific, and personal promo codes.
          Codes created here are validated during booking and usage is recorded automatically.
        </Text>
      </Card>

      <Grid templateColumns={{ base: "1fr", md: "repeat(4, minmax(0, 1fr))" }} gap="16px">
        {[
          { label: "Total codes", value: summary.total },
          { label: "Active", value: summary.active },
          { label: "Personal", value: summary.personal },
          { label: "Redemptions", value: summary.uses },
        ].map((item) => (
          <Card key={item.label} p="18px">
            <Text color={textColorSecondary} fontSize="sm" mb="4px">
              {item.label}
            </Text>
            <Text color={textColorPrimary} fontWeight="900" fontSize="3xl" lineHeight="1">
              {item.value}
            </Text>
          </Card>
        ))}
      </Grid>

      <Card p={{ base: "18px", md: "22px" }}>
        <Flex justify="space-between" gap="14px" align={{ base: "flex-start", lg: "center" }} direction={{ base: "column", lg: "row" }} mb="18px">
          <Box>
            <Text color={textColorPrimary} fontWeight="800" fontSize="xl">
              Quick Promo Generator
            </Text>
            <Text color={textColorSecondary} fontSize="sm">
              Pick a scenario, set discount and optional targets. The generator fills all copy,
              dates, limits, eligibility, and terms automatically.
            </Text>
          </Box>
          <Flex gap="10px" wrap="wrap">
            <Button variant="light" onClick={generatePromoDraft}>
              Generate draft
            </Button>
            <Button variant="brand" onClick={() => void handleGenerateAndCreate()} isLoading={savingState === "saving"}>
              Generate & create
            </Button>
          </Flex>
        </Flex>

        <Grid templateColumns={{ base: "1fr", md: "repeat(2, minmax(0, 1fr))", xl: "repeat(6, minmax(0, 1fr))" }} gap="12px">
          <FormControl>
            <FormLabel color={textColorSecondary} fontSize="sm">
              Scenario
            </FormLabel>
            <DashboardSelect<PromoTemplateKey>
              value={quickTemplate}
              onChange={setQuickTemplate}
              options={promoTemplateOptions}
            />
          </FormControl>
          <FormControl>
            <FormLabel color={textColorSecondary} fontSize="sm">
              Discount type
            </FormLabel>
            <DashboardSelect<OfferDiscountType>
              value={quickDiscountType}
              onChange={setQuickDiscountType}
              options={discountTypeOptions}
            />
          </FormControl>
          <FormControl>
            <FormLabel color={textColorSecondary} fontSize="sm">
              Discount
            </FormLabel>
            <DashboardNumberInput value={quickDiscountValue} onChange={(_, value) => setQuickDiscountValue(Number.isNaN(value) ? 0 : value)} />
          </FormControl>
          <FormControl>
            <FormLabel color={textColorSecondary} fontSize="sm">
              Active days
            </FormLabel>
            <DashboardNumberInput value={quickDurationDays} onChange={(_, value) => setQuickDurationDays(Number.isNaN(value) ? 30 : value)} />
          </FormControl>
          {renderVehicleSelect("Vehicles", quickVehicleSlugs, setQuickVehicleSlugs)}
          <FormControl>
            <FormLabel color={textColorSecondary} fontSize="sm">
              Assigned emails
            </FormLabel>
            <DashboardInput value={quickAssignedEmails} onChange={(event) => setQuickAssignedEmails(event.target.value)} placeholder="only for personal offers" />
          </FormControl>
        </Grid>
      </Card>

      <Card p={{ base: "18px", md: "22px" }}>
        <Flex justify="space-between" gap="14px" align={{ base: "flex-start", md: "center" }} direction={{ base: "column", md: "row" }} mb="18px">
          <Box>
            <Text color={textColorPrimary} fontWeight="800" fontSize="xl">
              {editingId ? "Edit promo code" : "Create promo code"}
            </Text>
            <Text color={textColorSecondary} fontSize="sm">
              Vehicle slugs, service slugs, and assigned emails accept comma-separated values.
            </Text>
          </Box>
          <Button variant="light" onClick={resetForm}>
            Reset
          </Button>
          <Button variant="light" onClick={() => setShowAdvancedFields((current) => !current)}>
            {showAdvancedFields ? "Hide advanced" : "Show advanced"}
          </Button>
        </Flex>

        <Grid templateColumns={{ base: "1fr", lg: "repeat(2, minmax(0, 1fr))" }} gap="14px">
          {renderTextInput("Code", "code", "FIRST15")}
          {renderTextInput("Image", "image", "/hero.png")}
          {renderTextInput("Title RU", "titleRu")}
          {renderTextInput("Title EN", "titleEn")}
          {renderTextInput("Excerpt RU", "excerptRu")}
          {renderTextInput("Excerpt EN", "excerptEn")}
          {renderTextInput("Badge RU", "badgeRu")}
          {renderTextInput("Badge EN", "badgeEn")}

          <FormControl>
            <FormLabel color={textColorSecondary} fontSize="sm">
              Discount type
            </FormLabel>
            <DashboardSelect<OfferDiscountType>
              value={form.discountType}
              onChange={(value) =>
                setForm((current) => ({
                  ...current,
                  discountType: value,
                }))
              }
              options={discountTypeOptions}
            />
          </FormControl>

          {renderNumberInput("Discount value", "discountValue")}

          <FormControl>
            <FormLabel color={textColorSecondary} fontSize="sm">
              Applies to
            </FormLabel>
            <DashboardSelect<OfferApplyScope>
              value={form.applyScope}
              onChange={(value) =>
                setForm((current) => ({
                  ...current,
                  applyScope: value,
                }))
              }
              options={applyScopeOptions}
            />
          </FormControl>

          <FormControl>
            <FormLabel color={textColorSecondary} fontSize="sm">
              Audience
            </FormLabel>
            <DashboardSelect<OfferAudience>
              value={form.audience}
              onChange={(value) =>
                setForm((current) => ({
                  ...current,
                  audience: value,
                }))
              }
              options={audienceOptions}
            />
          </FormControl>

          {renderNumberInput("Minimum rental days", "minRentalDays")}
          {renderNumberInput("Minimum estimate", "minSubtotalUsd")}
          {renderVehicleSelect("Vehicles", form.vehicleSlugs, (vehicleSlugs) =>
            setForm((current) => ({
              ...current,
              vehicleSlugs,
            }))
          )}
          {renderCsvInput("Assigned emails", "assignedEmails")}
          {showAdvancedFields ? (
            <>
              {renderNumberInput("Max total uses (0 = unlimited)", "maxTotalUses")}
              {renderNumberInput("Max uses per user", "maxUsesPerUser")}
              {renderCsvInput("Service slugs", "serviceSlugs")}
              {renderTextInput("Image alt RU", "imageAltRu")}
              {renderTextInput("Image alt EN", "imageAltEn")}
            </>
          ) : null}

          <FormControl>
            <FormLabel color={textColorSecondary} fontSize="sm">
              Starts at
            </FormLabel>
            <DashboardInput type="date" value={form.startsAt} onChange={(event) => setTextField("startsAt", event.target.value)} />
          </FormControl>

          <FormControl>
            <FormLabel color={textColorSecondary} fontSize="sm">
              Ends at
            </FormLabel>
            <DashboardInput
              type="date"
              value={form.endsAt || ""}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  endsAt: event.target.value || null,
                }))
              }
            />
          </FormControl>
        </Grid>

        <Collapse in={showAdvancedFields} animateOpacity>
          <Grid templateColumns={{ base: "1fr", lg: "repeat(2, minmax(0, 1fr))" }} gap="14px" mt="14px">
            <FormControl>
              <FormLabel color={textColorSecondary} fontSize="sm">
                Description RU
              </FormLabel>
              <DashboardTextarea value={form.descriptionRu} minH="120px" onChange={(event) => setTextField("descriptionRu", event.target.value)} />
            </FormControl>
            <FormControl>
              <FormLabel color={textColorSecondary} fontSize="sm">
                Description EN
              </FormLabel>
              <DashboardTextarea value={form.descriptionEn} minH="120px" onChange={(event) => setTextField("descriptionEn", event.target.value)} />
            </FormControl>
            <FormControl>
              <FormLabel color={textColorSecondary} fontSize="sm">
                Terms RU
              </FormLabel>
              <DashboardTextarea value={form.termsRu} minH="100px" onChange={(event) => setTextField("termsRu", event.target.value)} />
            </FormControl>
            <FormControl>
              <FormLabel color={textColorSecondary} fontSize="sm">
                Terms EN
              </FormLabel>
              <DashboardTextarea value={form.termsEn} minH="100px" onChange={(event) => setTextField("termsEn", event.target.value)} />
            </FormControl>
          </Grid>
        </Collapse>

        <Flex mt="18px" justify="space-between" gap="14px" align={{ base: "flex-start", md: "center" }} direction={{ base: "column", md: "row" }}>
          <DashboardCheckbox
            isChecked={form.isPublished}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                isPublished: event.target.checked,
              }))
            }
          >
            Published
          </DashboardCheckbox>

          <Flex gap="10px" align="center">
            {savingMessage ? (
              <Text color={savingState === "error" ? "red.400" : textColorSecondary} fontSize="sm">
                {savingMessage}
              </Text>
            ) : null}
            <Button variant="brand" onClick={handleSave} isLoading={savingState === "saving"}>
              {editingId ? "Save changes" : "Create code"}
            </Button>
          </Flex>
        </Flex>
      </Card>

      {state.status === "loading" ? (
        <Flex minH="36vh" align="center" justify="center">
          <Spinner color="brand.400" thickness="4px" speed="0.65s" size="xl" />
        </Flex>
      ) : state.status === "error" ? (
        <Card p="22px">
          <Text color={textColorSecondary}>{state.message}</Text>
        </Card>
      ) : (
        <Flex direction="column" gap="14px">
          {state.data.map((promo) => (
            <Card key={promo.id} p={{ base: "18px", md: "20px" }}>
              <Flex direction={{ base: "column", xl: "row" }} gap="16px" align={{ xl: "center" }}>
                <Box flex="1" minW="0">
                  <Flex wrap="wrap" gap="8px" mb="10px">
                    <Badge colorScheme={promo.isPublished ? "green" : "red"}>
                      {promo.isPublished ? "Published" : "Disabled"}
                    </Badge>
                    <Badge colorScheme="purple">{promo.audience}</Badge>
                    <Badge colorScheme="blue">{promo.applyScope}</Badge>
                  </Flex>
                  <Text color={textColorPrimary} fontWeight="900" fontSize="xl">
                    {promo.promoCode} · {getDiscountLabel(promo)}
                  </Text>
                  <Text color={textColorSecondary} fontSize="sm" mt="4px">
                    {promo.title}
                  </Text>
                </Box>

                <Grid templateColumns={{ base: "repeat(2, minmax(0, 1fr))", md: "repeat(4, minmax(0, 1fr))" }} gap="10px" flex="1">
                  {[
                    { label: "Uses", value: `${promo.usageCount}${promo.maxTotalUses ? `/${promo.maxTotalUses}` : ""}` },
                    { label: "Per user", value: promo.maxUsesPerUser },
                    { label: "Min days", value: promo.minRentalDays },
                    { label: "Min estimate", value: formatUsd(promo.minSubtotalUsd) },
                  ].map((item) => (
                    <Box key={item.label} bg={mutedSurface} borderRadius="18px" px="12px" py="12px" border="1px solid" borderColor={borderColor}>
                      <Text color={textColorSecondary} fontSize="xs" mb="5px">
                        {item.label}
                      </Text>
                      <Text color={textColorPrimary} fontWeight="800" fontSize="sm">
                        {item.value}
                      </Text>
                    </Box>
                  ))}
                </Grid>

                <Flex gap="10px" flexShrink={0}>
                  <Button variant="light" onClick={() => handleEdit(promo)}>
                    Edit
                  </Button>
                  <Button colorScheme="red" variant="outline" onClick={() => void handleDelete(promo)}>
                    Delete
                  </Button>
                </Flex>
              </Flex>
            </Card>
          ))}
        </Flex>
      )}
    </Flex>
  )
}
