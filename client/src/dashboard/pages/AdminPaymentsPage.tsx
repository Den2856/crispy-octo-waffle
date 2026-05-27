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
import { MdAccountBalanceWallet, MdCreditCard, MdPaid, MdReceiptLong } from "react-icons/md"
import { getAdminBookings } from "../../api/bookings"
import { createPayment, fetchAdminPayments, updatePayment } from "../../api/operations"
import type { AdminBookingListItem } from "../../types/booking"
import type {
  CreatePaymentPayload,
  PaymentProvider,
  PaymentRecord,
  PaymentStatus,
  PaymentType,
} from "../../types/operations"
import Card from "../components/Card"
import { DashboardCheckbox, DashboardNumberInput, DashboardSelect, DashboardTextarea } from "../components/inputs"
import { formatBookingDateRange } from "../utils/bookings"
import { formatUsd } from "../utils/loyalty"

const providerOptions: PaymentProvider[] = ["manual", "mock", "bank_transfer", "cash", "card"]
const statusOptions: PaymentStatus[] = ["pending", "authorized", "paid", "failed", "refunded", "cancelled"]
const typeOptions: PaymentType[] = ["rental", "deposit", "refund", "damage_charge"]

type PageState = {
  status: "loading" | "success" | "error"
  payments: PaymentRecord[]
  bookings: AdminBookingListItem[]
  message: string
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

const providerSelectOptions = providerOptions.map((provider) => ({
  value: provider,
  label: formatLabel(provider),
}))

const statusSelectOptions = statusOptions.map((status) => ({
  value: status,
  label: formatLabel(status),
}))

const typeSelectOptions = typeOptions.map((type) => ({
  value: type,
  label: formatLabel(type),
}))

function getStatusTheme(status: PaymentStatus) {
  switch (status) {
    case "paid":
      return { bg: "rgba(41, 204, 106, 0.14)", text: "#29CC6A", border: "rgba(41, 204, 106, 0.24)" }
    case "authorized":
      return { bg: "rgba(49, 112, 255, 0.12)", text: "#2B6CF6", border: "rgba(49, 112, 255, 0.22)" }
    case "failed":
    case "cancelled":
      return { bg: "rgba(225, 29, 72, 0.12)", text: "#E11D48", border: "rgba(225, 29, 72, 0.24)" }
    case "refunded":
      return { bg: "rgba(100, 116, 139, 0.14)", text: "#64748B", border: "rgba(100, 116, 139, 0.24)" }
    default:
      return { bg: "rgba(255, 181, 71, 0.16)", text: "#FFB547", border: "rgba(255, 181, 71, 0.26)" }
  }
}

function StatusBadge({ status }: { status: PaymentStatus }) {
  const theme = getStatusTheme(status)

  return (
    <Box px="12px" py="7px" borderRadius="999px" bg={theme.bg} border="1px solid" borderColor={theme.border}>
      <Text color={theme.text} fontSize="sm" fontWeight="800">
        {formatLabel(status)}
      </Text>
    </Box>
  )
}

export default function AdminPaymentsPage() {
  const toast = useToast()
  const [state, setState] = useState<PageState>({
    status: "loading",
    payments: [],
    bookings: [],
    message: "",
  })
  const [form, setForm] = useState<CreatePaymentPayload>({
    bookingId: "",
    provider: "card",
    type: "rental",
    amountUsd: 0,
    markPaid: true,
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
      payments: [],
      bookings: [],
      message: "",
    })

    void Promise.all([fetchAdminPayments(controller.signal), getAdminBookings(controller.signal)])
      .then(([payments, bookings]) => {
        setState({
          status: "success",
          payments,
          bookings,
          message: "",
        })
        setForm((current) => ({
          ...current,
          bookingId: current.bookingId || bookings[0]?.id || "",
          amountUsd: current.amountUsd || bookings[0]?.totalAmountUsd || 0,
        }))
      })
      .catch((error) => {
        if (controller.signal.aborted) {
          return
        }

        setState({
          status: "error",
          payments: [],
          bookings: [],
          message: error instanceof Error ? error.message : "Failed to load payments.",
        })
      })

    return () => controller.abort()
  }, [])

  const bookingById = useMemo(
    () => new Map(state.bookings.map((booking) => [booking.id, booking])),
    [state.bookings],
  )

  const summary = useMemo(
    () => ({
      total: state.payments.length,
      paid: state.payments.filter((item) => item.status === "paid").length,
      pending: state.payments.filter((item) => item.status === "pending").length,
      revenue: state.payments
        .filter((item) => item.status === "paid" && item.type !== "refund")
        .reduce((total, item) => total + item.amountUsd, 0),
    }),
    [state.payments],
  )

  function updateForm<K extends keyof CreatePaymentPayload>(key: K, value: CreatePaymentPayload[K]) {
    setForm((current) => ({
      ...current,
      [key]: value,
    }))
  }

  function handleBookingChange(bookingId: string) {
    const booking = bookingById.get(bookingId)
    setForm((current) => ({
      ...current,
      bookingId,
      amountUsd: booking?.totalAmountUsd || current.amountUsd,
    }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsSubmitting(true)

    try {
      const created = await createPayment(form)
      setState((current) => ({
        ...current,
        status: "success",
        payments: [created, ...current.payments],
      }))
      toast({ title: "Payment created", status: "success", duration: 2200 })
    } catch (error) {
      toast({
        title: "Could not create payment",
        description: error instanceof Error ? error.message : "Request failed",
        status: "error",
        duration: 3200,
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleStatusChange(payment: PaymentRecord, status: PaymentStatus) {
    const updated = await updatePayment(payment.id, {
      status,
      notes: payment.notes,
    })
    setState((current) => ({
      ...current,
      payments: current.payments.map((item) => (item.id === payment.id ? updated : item)),
    }))
  }

  return (
    <Flex direction="column" gap="20px">
      <Card p={{ base: "18px", md: "22px" }}>
        <Text color={textColorPrimary} fontWeight="800" fontSize="2xl" mb="8px">
          Payments
        </Text>
        <Text color={textColorSecondary} maxW="770px">
          Track rental charges, deposits, refunds, and damage charges tied to bookings. Paid rental
          payments confirm pending bookings automatically.
        </Text>
      </Card>

      <Grid templateColumns={{ base: "1fr", md: "repeat(4, minmax(0, 1fr))" }} gap="16px">
        {[
          { label: "Payments", value: summary.total, icon: MdReceiptLong },
          { label: "Paid", value: summary.paid, icon: MdPaid },
          { label: "Pending", value: summary.pending, icon: MdCreditCard },
          { label: "Captured", value: formatUsd(summary.revenue), icon: MdAccountBalanceWallet },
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
            New Payment
          </Text>
          <Grid templateColumns={{ base: "1fr", md: "repeat(2, minmax(0, 1fr))", xl: "repeat(4, minmax(0, 1fr))" }} gap="12px">
            <DashboardSelect
              value={form.bookingId}
              onChange={handleBookingChange}
              placeholder="Select booking"
              options={state.bookings.map((booking) => ({
                value: booking.id,
                label: `${booking.referenceCode} - ${booking.vehicleName}`,
              }))}
            />
            <DashboardNumberInput value={form.amountUsd} onChange={(_, value) => updateForm("amountUsd", Number.isNaN(value) ? 0 : value)} placeholder="Base amount" />
            <DashboardSelect<PaymentProvider>
              value={form.provider}
              onChange={(value) => updateForm("provider", value)}
              options={providerSelectOptions}
            />
            <DashboardSelect<PaymentType>
              value={form.type}
              onChange={(value) => updateForm("type", value)}
              options={typeSelectOptions}
            />
            <DashboardTextarea
              gridColumn={{ base: "span 1", md: "span 2" }}
              value={form.notes}
              onChange={(event) => updateForm("notes", event.target.value)}
              placeholder="Notes"
              minH="42px"
            />
            <Flex align="center" minH="42px">
              <DashboardCheckbox isChecked={form.markPaid} onChange={(event) => updateForm("markPaid", event.target.checked)}>
                Mark paid
              </DashboardCheckbox>
            </Flex>
          </Grid>
          <Button mt="14px" type="submit" variant="brand" isLoading={isSubmitting} isDisabled={!form.bookingId}>
            Create payment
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
          {state.payments.map((payment) => {
            const booking = bookingById.get(payment.bookingId)

            return (
              <Card key={payment.id} p={{ base: "18px", md: "20px" }} border="1px solid" borderColor={borderColor}>
                <Flex direction={{ base: "column", lg: "row" }} gap="16px" justify="space-between">
                  <Box flex="1" minW="0">
                    <Flex align="center" gap="10px" wrap="wrap" mb="8px">
                      <Text color={textColorPrimary} fontWeight="800" fontSize="lg">
                        {payment.reference}
                      </Text>
                      <StatusBadge status={payment.status} />
                    </Flex>
                    <Text color={textColorSecondary} fontSize="sm">
                      {formatLabel(payment.type)} • {formatLabel(payment.provider)} • {formatDateTime(payment.createdAt)}
                    </Text>
                    {booking ? (
                      <Text color={textColorSecondary} fontSize="sm" mt="4px">
                        {booking.referenceCode} • {booking.vehicleName} • {formatBookingDateRange(booking.pickupDate, booking.dropoffDate)}
                      </Text>
                    ) : (
                      <Text color={textColorSecondary} fontSize="sm" mt="4px">
                        Booking {payment.bookingId}
                      </Text>
                    )}
                    {payment.notes ? (
                      <Text color={textColorPrimary} fontSize="sm" mt="10px">
                        {payment.notes}
                      </Text>
                    ) : null}
                  </Box>
                  <Flex align={{ base: "stretch", lg: "center" }} gap="12px" direction={{ base: "column", sm: "row" }}>
                    <Box bg={mutedSurface} borderRadius="16px" px="14px" py="11px" minW="130px">
                      <Text color={textColorSecondary} fontSize="xs" mb="4px" textTransform="uppercase">
                        Amount
                      </Text>
                      <Text color={textColorPrimary} fontWeight="900">
                        {formatUsd(payment.amountUsd)}
                      </Text>
                    </Box>
                    <DashboardSelect<PaymentStatus>
                      value={payment.status}
                      onChange={(value) => void handleStatusChange(payment, value)}
                      options={statusSelectOptions}
                      maxW={{ lg: "170px" }}
                    />
                  </Flex>
                </Flex>
              </Card>
            )
          })}
        </Flex>
      )}
    </Flex>
  )
}
