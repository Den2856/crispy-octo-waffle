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
import { MdBlock, MdDeleteOutline, MdEventBusy, MdLockClock, MdSchedule } from "react-icons/md"
import {
  createAvailabilityBlock,
  deleteAvailabilityBlock,
  fetchAdminAvailabilityBlocks,
  updateAvailabilityBlock,
} from "../../api/operations"
import type {
  AvailabilityBlockPayload,
  AvailabilityBlockReason,
  AvailabilityBlockRecord,
  AvailabilityBlockStatus,
} from "../../types/operations"
import Card from "../components/Card"
import { DashboardInput, DashboardSelect, DashboardTextarea } from "../components/inputs"

const reasonOptions: AvailabilityBlockReason[] = [
  "maintenance",
  "cleaning",
  "manual_hold",
  "damage",
  "private_event",
]

const statusOptions: AvailabilityBlockStatus[] = ["scheduled", "active", "resolved", "cancelled"]

type PageState = {
  status: "loading" | "success" | "error"
  data: AvailabilityBlockRecord[]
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

const reasonSelectOptions = reasonOptions.map((reason) => ({
  value: reason,
  label: formatLabel(reason),
}))

const statusSelectOptions = statusOptions.map((status) => ({
  value: status,
  label: formatLabel(status),
}))

function getStatusTheme(status: AvailabilityBlockStatus) {
  switch (status) {
    case "active":
      return { bg: "rgba(225, 29, 72, 0.12)", text: "#E11D48", border: "rgba(225, 29, 72, 0.24)" }
    case "resolved":
      return { bg: "rgba(41, 204, 106, 0.14)", text: "#29CC6A", border: "rgba(41, 204, 106, 0.24)" }
    case "cancelled":
      return { bg: "rgba(100, 116, 139, 0.14)", text: "#64748B", border: "rgba(100, 116, 139, 0.24)" }
    default:
      return { bg: "rgba(49, 112, 255, 0.12)", text: "#2B6CF6", border: "rgba(49, 112, 255, 0.22)" }
  }
}

function StatusBadge({ status }: { status: AvailabilityBlockStatus }) {
  const theme = getStatusTheme(status)

  return (
    <Box px="12px" py="7px" borderRadius="999px" bg={theme.bg} border="1px solid" borderColor={theme.border}>
      <Text color={theme.text} fontSize="sm" fontWeight="800">
        {formatLabel(status)}
      </Text>
    </Box>
  )
}

export default function AdminAvailabilityBlocksPage() {
  const toast = useToast()
  const [state, setState] = useState<PageState>({
    status: "loading",
    data: [],
    message: "",
  })
  const [form, setForm] = useState<AvailabilityBlockPayload>({
    vehicleSlug: "bmw-ix-xdrive60",
    reason: "manual_hold",
    status: "scheduled",
    title: "Manual availability hold",
    startDate: toDateInput(2, 9),
    endDate: toDateInput(3, 18),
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

    void fetchAdminAvailabilityBlocks(controller.signal)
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
          message: error instanceof Error ? error.message : "Failed to load availability blocks.",
        })
      })

    return () => controller.abort()
  }, [])

  const summary = useMemo(
    () => ({
      total: state.data.length,
      active: state.data.filter((item) => item.status === "active").length,
      scheduled: state.data.filter((item) => item.status === "scheduled").length,
      manual: state.data.filter((item) => item.sourceType === "manual").length,
    }),
    [state.data],
  )

  function updateForm<K extends keyof AvailabilityBlockPayload>(
    key: K,
    value: AvailabilityBlockPayload[K],
  ) {
    setForm((current) => ({
      ...current,
      [key]: value,
    }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsSubmitting(true)

    try {
      const created = await createAvailabilityBlock({
        ...form,
        startDate: toIsoDate(form.startDate),
        endDate: toIsoDate(form.endDate),
      })
      setState((current) => ({
        ...current,
        status: "success",
        data: [created, ...current.data],
      }))
      toast({ title: "Availability block created", status: "success", duration: 2200 })
    } catch (error) {
      toast({
        title: "Could not create availability block",
        description: error instanceof Error ? error.message : "Request failed",
        status: "error",
        duration: 3200,
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleStatusChange(blockId: string, status: AvailabilityBlockStatus) {
    const updated = await updateAvailabilityBlock(blockId, { status })
    setState((current) => ({
      ...current,
      data: current.data.map((item) => (item.id === blockId ? updated : item)),
    }))
  }

  async function handleDelete(blockId: string) {
    await deleteAvailabilityBlock(blockId)
    setState((current) => ({
      ...current,
      data: current.data.filter((item) => item.id !== blockId),
    }))
  }

  return (
    <Flex direction="column" gap="20px">
      <Card p={{ base: "18px", md: "22px" }}>
        <Text color={textColorPrimary} fontWeight="800" fontSize="2xl" mb="8px">
          Availability Blocks
        </Text>
        <Text color={textColorSecondary} maxW="780px">
          Control manual holds and operational vehicle blocks that prevent bookings during service,
          cleaning, damage repair, or private events.
        </Text>
      </Card>

      <Grid templateColumns={{ base: "1fr", md: "repeat(4, minmax(0, 1fr))" }} gap="16px">
        {[
          { label: "Blocks", value: summary.total, icon: MdEventBusy },
          { label: "Active", value: summary.active, icon: MdBlock },
          { label: "Scheduled", value: summary.scheduled, icon: MdSchedule },
          { label: "Manual", value: summary.manual, icon: MdLockClock },
        ].map((item) => (
          <Card key={item.label} p="18px">
            <Flex align="center" justify="space-between" gap="12px">
              <Box>
                <Text color={textColorSecondary} fontSize="sm" mb="4px">
                  {item.label}
                </Text>
                <Text color={textColorPrimary} fontWeight="900" fontSize="3xl" lineHeight="1">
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
            New Manual Block
          </Text>
          <Grid templateColumns={{ base: "1fr", md: "repeat(2, minmax(0, 1fr))", xl: "repeat(4, minmax(0, 1fr))" }} gap="12px">
            <DashboardInput value={form.vehicleSlug} onChange={(event) => updateForm("vehicleSlug", event.target.value)} placeholder="vehicle-slug" />
            <DashboardInput value={form.title} onChange={(event) => updateForm("title", event.target.value)} placeholder="Title" />
            <DashboardSelect<AvailabilityBlockReason>
              value={form.reason}
              onChange={(value) => updateForm("reason", value)}
              options={reasonSelectOptions}
            />
            <DashboardSelect<AvailabilityBlockStatus>
              value={form.status}
              onChange={(value) => updateForm("status", value)}
              options={statusSelectOptions}
            />
            <DashboardInput type="datetime-local" value={form.startDate} onChange={(event) => updateForm("startDate", event.target.value)} />
            <DashboardInput type="datetime-local" value={form.endDate} onChange={(event) => updateForm("endDate", event.target.value)} />
            <DashboardTextarea
              gridColumn={{ base: "span 1", md: "span 2" }}
              value={form.notes}
              onChange={(event) => updateForm("notes", event.target.value)}
              placeholder="Notes"
              minH="42px"
            />
          </Grid>
          <Button mt="14px" type="submit" variant="brand" isLoading={isSubmitting}>
            Create block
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
          {state.data.map((block) => (
            <Card key={block.id} p={{ base: "18px", md: "20px" }} border="1px solid" borderColor={borderColor}>
              <Flex direction={{ base: "column", lg: "row" }} gap="16px" justify="space-between">
                <Box flex="1" minW="0">
                  <Flex align="center" gap="10px" wrap="wrap" mb="8px">
                    <Text color={textColorPrimary} fontWeight="800" fontSize="lg">
                      {block.title}
                    </Text>
                    <StatusBadge status={block.status} />
                  </Flex>
                  <Text color={textColorSecondary} fontSize="sm">
                    {block.vehicleSlug} • {formatLabel(block.reason)} • {block.sourceType}
                  </Text>
                  <Text color={textColorSecondary} fontSize="sm" mt="4px">
                    {formatDateTime(block.startDate)} - {formatDateTime(block.endDate)}
                  </Text>
                  {block.notes ? (
                    <Text color={textColorPrimary} fontSize="sm" mt="10px">
                      {block.notes}
                    </Text>
                  ) : null}
                </Box>
                <Flex align={{ base: "stretch", lg: "center" }} gap="10px" direction={{ base: "column", sm: "row" }}>
                  <DashboardSelect<AvailabilityBlockStatus>
                    value={block.status}
                    onChange={(value) => void handleStatusChange(block.id, value)}
                    options={statusSelectOptions}
                    maxW={{ lg: "170px" }}
                  />
                  {block.sourceType === "manual" ? (
                    <Button
                      variant="light"
                      colorScheme="red"
                      leftIcon={<Icon as={MdDeleteOutline} />}
                      onClick={() => void handleDelete(block.id)}
                    >
                      Delete
                    </Button>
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
