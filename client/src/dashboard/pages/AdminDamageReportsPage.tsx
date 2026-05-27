import {
  Box,
  Button,
  Flex,
  Grid,
  Icon,
  Spinner,
  Text,
  useColorModeValue,
  useToast,
} from "@chakra-ui/react"
import { FormEvent, useEffect, useMemo, useState } from "react"
import { MdCarCrash, MdConstruction, MdPaid, MdReportProblem } from "react-icons/md"
import { createDamageReport, fetchAdminDamageReports, updateDamageReport } from "../../api/operations"
import type {
  DamageReport,
  DamageReportPayload,
  DamageSeverity,
  DamageStatus,
} from "../../types/operations"
import Card from "../components/Card"
import { DashboardInput, DashboardNumberInput, DashboardSelect, DashboardTextarea } from "../components/inputs"
import { formatUsd } from "../utils/loyalty"

const severityOptions: DamageSeverity[] = ["minor", "moderate", "major"]
const statusOptions: DamageStatus[] = ["open", "estimated", "in_repair", "resolved", "waived"]

type PageState = {
  status: "loading" | "success" | "error"
  data: DamageReport[]
  message: string
}

function toDateInput(offsetDays: number, hour: number) {
  const date = new Date()
  date.setDate(date.getDate() + offsetDays)
  date.setHours(hour, 0, 0, 0)
  const timezoneOffsetMs = date.getTimezoneOffset() * 60 * 1000
  return new Date(date.getTime() - timezoneOffsetMs).toISOString().slice(0, 16)
}

function toIsoDate(value: string) {
  return new Date(value).toISOString()
}

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value))
}

function formatLabel(value: string) {
  return value
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ")
}

const severitySelectOptions = severityOptions.map((severity) => ({
  value: severity,
  label: formatLabel(severity),
}))

const statusSelectOptions = statusOptions.map((status) => ({
  value: status,
  label: formatLabel(status),
}))

function parsePhotoUrls(value: string) {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
}

function getStatusTheme(status: DamageStatus) {
  switch (status) {
    case "open":
    case "in_repair":
      return { bg: "rgba(225, 29, 72, 0.12)", text: "#E11D48", border: "rgba(225, 29, 72, 0.24)" }
    case "resolved":
    case "waived":
      return { bg: "rgba(41, 204, 106, 0.14)", text: "#29CC6A", border: "rgba(41, 204, 106, 0.24)" }
    default:
      return { bg: "rgba(255, 181, 71, 0.16)", text: "#FFB547", border: "rgba(255, 181, 71, 0.26)" }
  }
}

function getSeverityTheme(severity: DamageSeverity) {
  switch (severity) {
    case "major":
      return { bg: "rgba(225, 29, 72, 0.12)", text: "#E11D48", border: "rgba(225, 29, 72, 0.24)" }
    case "moderate":
      return { bg: "rgba(255, 181, 71, 0.16)", text: "#FFB547", border: "rgba(255, 181, 71, 0.26)" }
    default:
      return { bg: "rgba(49, 112, 255, 0.12)", text: "#2B6CF6", border: "rgba(49, 112, 255, 0.22)" }
  }
}

function Badge({ label, theme }: { label: string; theme: { bg: string; text: string; border: string } }) {
  return (
    <Box px="12px" py="7px" borderRadius="999px" bg={theme.bg} border="1px solid" borderColor={theme.border}>
      <Text color={theme.text} fontSize="sm" fontWeight="800">
        {label}
      </Text>
    </Box>
  )
}

export default function AdminDamageReportsPage() {
  const toast = useToast()
  const [state, setState] = useState<PageState>({
    status: "loading",
    data: [],
    message: "",
  })
  const [form, setForm] = useState<DamageReportPayload>({
    bookingId: "",
    vehicleSlug: "bmw-ix-xdrive60",
    severity: "minor",
    status: "open",
    description: "",
    photoUrls: [],
    repairEstimateUsd: 0,
    chargeToCustomerUsd: 0,
    reportedAt: toDateInput(0, 12),
    resolvedAt: "",
  })
  const [photoUrlText, setPhotoUrlText] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  const textColorPrimary = useColorModeValue("secondaryGray.900", "white")
  const textColorSecondary = useColorModeValue("secondaryGray.600", "secondaryGray.400")
  const borderColor = useColorModeValue("secondaryGray.200", "whiteAlpha.100")
  const mutedSurface = useColorModeValue("secondaryGray.300", "whiteAlpha.50")

  useEffect(() => {
    const controller = new AbortController()

    setState({
      status: "loading",
      data: [],
      message: "",
    })

    void fetchAdminDamageReports(controller.signal)
      .then((data) => {
        setState({
          status: "success",
          data,
          message: "",
        })
      })
      .catch((error) => {
        if (controller.signal.aborted) {
          return
        }

        setState({
          status: "error",
          data: [],
          message: error instanceof Error ? error.message : "Failed to load damage reports.",
        })
      })

    return () => controller.abort()
  }, [])

  const summary = useMemo(
    () => ({
      total: state.data.length,
      unresolved: state.data.filter((item) => !["resolved", "waived"].includes(item.status)).length,
      inRepair: state.data.filter((item) => item.status === "in_repair").length,
      charges: state.data.reduce((total, item) => total + item.chargeToCustomerUsd, 0),
    }),
    [state.data],
  )

  function updateForm<K extends keyof DamageReportPayload>(key: K, value: DamageReportPayload[K]) {
    setForm((current) => ({
      ...current,
      [key]: value,
    }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsSubmitting(true)

    try {
      const payload: DamageReportPayload = {
        ...form,
        photoUrls: parsePhotoUrls(photoUrlText),
        reportedAt: toIsoDate(form.reportedAt),
        resolvedAt: form.resolvedAt ? toIsoDate(form.resolvedAt) : undefined,
      }
      const created = await createDamageReport(payload)
      setState((current) => ({
        ...current,
        status: "success",
        data: [created, ...current.data],
      }))
      toast({ title: "Damage report created", status: "success", duration: 2200 })
    } catch (error) {
      toast({
        title: "Could not create damage report",
        description: error instanceof Error ? error.message : "Request failed",
        status: "error",
        duration: 3200,
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleStatusChange(reportId: string, status: DamageStatus) {
    const updated = await updateDamageReport(reportId, {
      status,
      resolvedAt: ["resolved", "waived"].includes(status) ? new Date().toISOString() : "",
    })
    setState((current) => ({
      ...current,
      data: current.data.map((item) => (item.id === reportId ? updated : item)),
    }))
  }

  return (
    <Flex direction="column" gap="20px">
      <Card p={{ base: "18px", md: "22px" }}>
        <Text color={textColorPrimary} fontWeight="800" fontSize="2xl" mb="8px">
          Damage Reports
        </Text>
        <Text color={textColorSecondary} maxW="790px">
          Record inspection findings, repair estimates, and customer charges. Active repair cases
          can be coordinated with availability blocks from the operations board.
        </Text>
      </Card>

      <Grid templateColumns={{ base: "1fr", md: "repeat(4, minmax(0, 1fr))" }} gap="16px">
        {[
          { label: "Reports", value: summary.total, icon: MdReportProblem },
          { label: "Unresolved", value: summary.unresolved, icon: MdCarCrash },
          { label: "In Repair", value: summary.inRepair, icon: MdConstruction },
          { label: "Charges", value: formatUsd(summary.charges), icon: MdPaid },
        ].map((item) => (
          <Card key={item.label} p="18px">
            <Flex align="center" justify="space-between" gap="12px">
              <Box>
                <Text color={textColorSecondary} fontSize="sm" mb="4px">
                  {item.label}
                </Text>
                <Text color={textColorPrimary} fontWeight="900" fontSize={typeof item.value === "number" ? "3xl" : "2xl"} lineHeight="1">
                  {item.value}
                </Text>
              </Box>
              <Flex align="center" justify="center" w="46px" h="46px" borderRadius="16px" bg={mutedSurface}>
                <Icon as={item.icon} color="brand.400" boxSize="24px" />
              </Flex>
            </Flex>
          </Card>
        ))}
      </Grid>

      <Box as="form" onSubmit={handleSubmit}>
        <Card p={{ base: "18px", md: "20px" }}>
          <Text color={textColorPrimary} fontWeight="800" mb="14px">
            New Damage Report
          </Text>
          <Grid templateColumns={{ base: "1fr", md: "repeat(2, minmax(0, 1fr))", xl: "repeat(4, minmax(0, 1fr))" }} gap="12px">
            <DashboardInput value={form.vehicleSlug} onChange={(event) => updateForm("vehicleSlug", event.target.value)} placeholder="vehicle-slug" />
            <DashboardInput value={form.bookingId} onChange={(event) => updateForm("bookingId", event.target.value)} placeholder="Booking id optional" />
            <DashboardSelect<DamageSeverity>
              value={form.severity}
              onChange={(value) => updateForm("severity", value)}
              options={severitySelectOptions}
            />
            <DashboardSelect<DamageStatus>
              value={form.status}
              onChange={(value) => updateForm("status", value)}
              options={statusSelectOptions}
            />
            <DashboardNumberInput value={form.repairEstimateUsd} onChange={(_, value) => updateForm("repairEstimateUsd", Number.isNaN(value) ? 0 : value)} placeholder="Repair estimate" />
            <DashboardNumberInput value={form.chargeToCustomerUsd} onChange={(_, value) => updateForm("chargeToCustomerUsd", Number.isNaN(value) ? 0 : value)} placeholder="Customer charge" />
            <DashboardInput type="datetime-local" value={form.reportedAt} onChange={(event) => updateForm("reportedAt", event.target.value)} />
            <DashboardInput type="datetime-local" value={form.resolvedAt || ""} onChange={(event) => updateForm("resolvedAt", event.target.value)} />
            <DashboardTextarea
              gridColumn={{ base: "span 1", md: "span 2" }}
              value={form.description}
              onChange={(event) => updateForm("description", event.target.value)}
              placeholder="Description"
              minH="42px"
            />
            <DashboardTextarea
              gridColumn={{ base: "span 1", md: "span 2" }}
              value={photoUrlText}
              onChange={(event) => setPhotoUrlText(event.target.value)}
              placeholder="Photo URLs, comma separated"
              minH="42px"
            />
          </Grid>
          <Button mt="14px" type="submit" variant="brand" isLoading={isSubmitting}>
            Create report
          </Button>
        </Card>
      </Box>

      {state.status === "loading" ? (
        <Flex minH="42vh" align="center" justify="center">
          <Spinner color="brand.400" thickness="4px" speed="0.65s" size="xl" />
        </Flex>
      ) : state.status === "error" ? (
        <Card p="22px">
          <Text color={textColorSecondary}>{state.message}</Text>
        </Card>
      ) : (
        <Flex direction="column" gap="14px">
          {state.data.map((report) => (
            <Card key={report.id} p={{ base: "18px", md: "20px" }} border="1px solid" borderColor={borderColor}>
              <Flex direction={{ base: "column", lg: "row" }} gap="16px" justify="space-between">
                <Box flex="1" minW="0">
                  <Flex align="center" gap="10px" wrap="wrap" mb="8px">
                    <Text color={textColorPrimary} fontWeight="800" fontSize="lg">
                      {report.vehicleSlug}
                    </Text>
                    <Badge label={formatLabel(report.status)} theme={getStatusTheme(report.status)} />
                    <Badge label={formatLabel(report.severity)} theme={getSeverityTheme(report.severity)} />
                  </Flex>
                  <Text color={textColorSecondary} fontSize="sm">
                    Reported {formatDateTime(report.reportedAt)}
                    {report.resolvedAt ? ` • Resolved ${formatDateTime(report.resolvedAt)}` : ""}
                  </Text>
                  <Text color={textColorPrimary} fontSize="sm" mt="10px">
                    {report.description}
                  </Text>
                  <Grid templateColumns={{ base: "1fr", md: "repeat(3, minmax(0, 1fr))" }} gap="10px" mt="12px">
                    {[
                      { label: "Estimate", value: formatUsd(report.repairEstimateUsd) },
                      { label: "Customer Charge", value: formatUsd(report.chargeToCustomerUsd) },
                      { label: "Photos", value: String(report.photoUrls.length) },
                    ].map((item) => (
                      <Box key={item.label} bg={mutedSurface} borderRadius="16px" px="12px" py="10px">
                        <Text color={textColorSecondary} fontSize="xs" mb="4px" textTransform="uppercase">
                          {item.label}
                        </Text>
                        <Text color={textColorPrimary} fontWeight="800" fontSize="sm">
                          {item.value}
                        </Text>
                      </Box>
                    ))}
                  </Grid>
                </Box>
                <Flex align={{ base: "stretch", lg: "center" }} gap="10px" direction={{ base: "column", sm: "row" }}>
                  <DashboardSelect<DamageStatus>
                    value={report.status}
                    onChange={(value) => void handleStatusChange(report.id, value)}
                    options={statusSelectOptions}
                    maxW={{ lg: "170px" }}
                  />
                </Flex>
              </Flex>
            </Card>
          ))}
        </Flex>
      )}
    </Flex>
  )
}
