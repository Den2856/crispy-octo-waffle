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
import { MdBuild, MdCarRepair, MdCheckCircle, MdEngineering, MdSchedule } from "react-icons/md"
import {
  createMaintenanceRecord,
  fetchAdminMaintenanceRecords,
  updateMaintenanceRecord,
} from "../../api/operations"
import type {
  MaintenancePayload,
  MaintenanceRecord,
  MaintenanceStatus,
  MaintenanceType,
} from "../../types/operations"
import Card from "../components/Card"
import { DashboardInput, DashboardNumberInput, DashboardSelect, DashboardTextarea } from "../components/inputs"
import { formatUsd } from "../utils/loyalty"

const typeOptions: MaintenanceType[] = ["inspection", "repair", "detailing", "tire_service", "software"]
const statusOptions: MaintenanceStatus[] = ["planned", "in_progress", "completed", "cancelled"]

type PageState = {
  status: "loading" | "success" | "error"
  data: MaintenanceRecord[]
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

const typeSelectOptions = typeOptions.map((type) => ({
  value: type,
  label: formatLabel(type),
}))

const statusSelectOptions = statusOptions.map((status) => ({
  value: status,
  label: formatLabel(status),
}))

function getStatusTheme(status: MaintenanceStatus) {
  switch (status) {
    case "in_progress":
      return { bg: "rgba(225, 29, 72, 0.12)", text: "#E11D48", border: "rgba(225, 29, 72, 0.24)" }
    case "completed":
      return { bg: "rgba(41, 204, 106, 0.14)", text: "#29CC6A", border: "rgba(41, 204, 106, 0.24)" }
    case "cancelled":
      return { bg: "rgba(100, 116, 139, 0.14)", text: "#64748B", border: "rgba(100, 116, 139, 0.24)" }
    default:
      return { bg: "rgba(49, 112, 255, 0.12)", text: "#2B6CF6", border: "rgba(49, 112, 255, 0.22)" }
  }
}

function StatusBadge({ status }: { status: MaintenanceStatus }) {
  const theme = getStatusTheme(status)

  return (
    <Box px="12px" py="7px" borderRadius="999px" bg={theme.bg} border="1px solid" borderColor={theme.border}>
      <Text color={theme.text} fontSize="sm" fontWeight="800">
        {formatLabel(status)}
      </Text>
    </Box>
  )
}

export default function AdminMaintenanceRecordsPage() {
  const toast = useToast()
  const [state, setState] = useState<PageState>({
    status: "loading",
    data: [],
    message: "",
  })
  const [form, setForm] = useState<MaintenancePayload>({
    vehicleSlug: "bmw-ix-xdrive60",
    type: "inspection",
    status: "planned",
    title: "Scheduled inspection",
    vendorName: "BMW Premium Service",
    odometerKm: 0,
    scheduledStartDate: toDateInput(2, 9),
    scheduledEndDate: toDateInput(2, 18),
    completedAt: "",
    estimatedCostUsd: 500,
    actualCostUsd: 0,
    notes: "",
  })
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

    void fetchAdminMaintenanceRecords(controller.signal)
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
          message: error instanceof Error ? error.message : "Failed to load maintenance records.",
        })
      })

    return () => controller.abort()
  }, [])

  const summary = useMemo(
    () => ({
      total: state.data.length,
      planned: state.data.filter((item) => item.status === "planned").length,
      inProgress: state.data.filter((item) => item.status === "in_progress").length,
      completed: state.data.filter((item) => item.status === "completed").length,
      estimatedCost: state.data.reduce((total, item) => total + item.estimatedCostUsd, 0),
    }),
    [state.data],
  )

  function updateForm<K extends keyof MaintenancePayload>(key: K, value: MaintenancePayload[K]) {
    setForm((current) => ({
      ...current,
      [key]: value,
    }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsSubmitting(true)

    try {
      const payload: MaintenancePayload = {
        ...form,
        scheduledStartDate: toIsoDate(form.scheduledStartDate),
        scheduledEndDate: toIsoDate(form.scheduledEndDate),
        completedAt: form.completedAt ? toIsoDate(form.completedAt) : undefined,
      }
      const created = await createMaintenanceRecord(payload)
      setState((current) => ({
        ...current,
        status: "success",
        data: [created, ...current.data],
      }))
      toast({ title: "Maintenance record created", status: "success", duration: 2200 })
    } catch (error) {
      toast({
        title: "Could not create maintenance record",
        description: error instanceof Error ? error.message : "Request failed",
        status: "error",
        duration: 3200,
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleStatusChange(recordId: string, status: MaintenanceStatus) {
    const updated = await updateMaintenanceRecord(recordId, {
      status,
      completedAt: status === "completed" ? new Date().toISOString() : "",
    })
    setState((current) => ({
      ...current,
      data: current.data.map((item) => (item.id === recordId ? updated : item)),
    }))
  }

  return (
    <Flex direction="column" gap="20px">
      <Card p={{ base: "18px", md: "22px" }}>
        <Text color={textColorPrimary} fontWeight="800" fontSize="2xl" mb="8px">
          Maintenance Records
        </Text>
        <Text color={textColorSecondary} maxW="800px">
          Plan inspections, repairs, detailing, tire work, and software service. Planned and active
          maintenance automatically controls vehicle availability.
        </Text>
      </Card>

      <Grid templateColumns={{ base: "1fr", md: "repeat(4, minmax(0, 1fr))" }} gap="16px">
        {[
          { label: "Records", value: summary.total, icon: MdBuild },
          { label: "Planned", value: summary.planned, icon: MdSchedule },
          { label: "In Progress", value: summary.inProgress, icon: MdEngineering },
          { label: "Estimated", value: formatUsd(summary.estimatedCost), icon: MdCarRepair },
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
            New Maintenance Record
          </Text>
          <Grid templateColumns={{ base: "1fr", md: "repeat(2, minmax(0, 1fr))", xl: "repeat(4, minmax(0, 1fr))" }} gap="12px">
            <DashboardInput value={form.vehicleSlug} onChange={(event) => updateForm("vehicleSlug", event.target.value)} placeholder="vehicle-slug" />
            <DashboardInput value={form.title} onChange={(event) => updateForm("title", event.target.value)} placeholder="Title" />
            <DashboardSelect<MaintenanceType>
              value={form.type}
              onChange={(value) => updateForm("type", value)}
              options={typeSelectOptions}
            />
            <DashboardSelect<MaintenanceStatus>
              value={form.status}
              onChange={(value) => updateForm("status", value)}
              options={statusSelectOptions}
            />
            <DashboardInput value={form.vendorName} onChange={(event) => updateForm("vendorName", event.target.value)} placeholder="Vendor" />
            <DashboardNumberInput value={form.odometerKm} onChange={(_, value) => updateForm("odometerKm", Number.isNaN(value) ? 0 : value)} placeholder="Odometer km" />
            <DashboardInput type="datetime-local" value={form.scheduledStartDate} onChange={(event) => updateForm("scheduledStartDate", event.target.value)} />
            <DashboardInput type="datetime-local" value={form.scheduledEndDate} onChange={(event) => updateForm("scheduledEndDate", event.target.value)} />
            <DashboardNumberInput value={form.estimatedCostUsd} onChange={(_, value) => updateForm("estimatedCostUsd", Number.isNaN(value) ? 0 : value)} placeholder="Estimated cost" />
            <DashboardNumberInput value={form.actualCostUsd} onChange={(_, value) => updateForm("actualCostUsd", Number.isNaN(value) ? 0 : value)} placeholder="Actual cost" />
            <DashboardTextarea
              gridColumn={{ base: "span 1", md: "span 2" }}
              value={form.notes}
              onChange={(event) => updateForm("notes", event.target.value)}
              placeholder="Notes"
              minH="42px"
            />
          </Grid>
          <Button mt="14px" type="submit" variant="brand" isLoading={isSubmitting}>
            Create record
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
          {state.data.map((record) => (
            <Card key={record.id} p={{ base: "18px", md: "20px" }} border="1px solid" borderColor={borderColor}>
              <Flex direction={{ base: "column", lg: "row" }} gap="16px" justify="space-between">
                <Box flex="1" minW="0">
                  <Flex align="center" gap="10px" wrap="wrap" mb="8px">
                    <Text color={textColorPrimary} fontWeight="800" fontSize="lg">
                      {record.title}
                    </Text>
                    <StatusBadge status={record.status} />
                  </Flex>
                  <Text color={textColorSecondary} fontSize="sm">
                    {record.vehicleSlug} • {formatLabel(record.type)} • {record.vendorName || "Internal"}
                  </Text>
                  <Text color={textColorSecondary} fontSize="sm" mt="4px">
                    {formatDateTime(record.scheduledStartDate)} - {formatDateTime(record.scheduledEndDate)}
                  </Text>
                  <Grid templateColumns={{ base: "1fr", md: "repeat(3, minmax(0, 1fr))" }} gap="10px" mt="12px">
                    {[
                      { label: "Odometer", value: `${record.odometerKm.toLocaleString("en-US")} km` },
                      { label: "Estimated", value: formatUsd(record.estimatedCostUsd) },
                      { label: "Actual", value: formatUsd(record.actualCostUsd) },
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
                  {record.notes ? (
                    <Text color={textColorPrimary} fontSize="sm" mt="10px">
                      {record.notes}
                    </Text>
                  ) : null}
                </Box>
                <Flex align={{ base: "stretch", lg: "center" }} gap="10px" direction={{ base: "column", sm: "row" }}>
                  <DashboardSelect<MaintenanceStatus>
                    value={record.status}
                    onChange={(value) => void handleStatusChange(record.id, value)}
                    options={statusSelectOptions}
                    maxW={{ lg: "180px" }}
                  />
                  {record.availabilityBlockId ? (
                    <Flex align="center" gap="6px" color="green.500" fontWeight="800" fontSize="sm">
                      <Icon as={MdCheckCircle} />
                      Blocks availability
                    </Flex>
                  ) : null}
                </Flex>
              </Flex>
            </Card>
          ))}
        </Flex>
      )}
    </Flex>
  )
}
