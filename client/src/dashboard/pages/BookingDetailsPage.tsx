import { Box, Button, Flex, Grid, Icon, Image, Spinner, Text, useColorModeValue, } from "@chakra-ui/react"
import { useEffect, useMemo, useState } from "react"
import { Link as RouterLink, useParams } from "react-router-dom"
import { MdArrowBack, MdBuildCircle, MdCheckCircle, MdDirectionsCar, MdReceiptLong, MdVerified, } from "react-icons/md"
import { getBookingDetail, updateBookingStatus } from "../../api/bookings"
import { useAuth } from "../../context/Auth"
import type { BookingDetail, BookingStatus } from "../../types/booking"
import Card from "../components/Card"
import { DashboardSelect } from "../components/inputs"
import { formatBookingDate, formatBookingDateRange, getBookingStatusLabel, getBookingStatusTheme, getBookingTimeline, } from "../utils/bookings"
import { formatUsd, getLoyaltyLabel } from "../utils/loyalty"

type BookingDetailsState = {
  status: "loading" | "success" | "error"
  data: BookingDetail | null
  message: string
}

const statusOptions: BookingStatus[] = [
  "pending",
  "confirmed",
  "prepared",
  "active",
  "completed",
  "cancelled",
]

const timelineIcons = {
  pending: MdReceiptLong,
  confirmed: MdVerified,
  prepared: MdBuildCircle,
  active: MdDirectionsCar,
  completed: MdCheckCircle,
}

export default function BookingDetailsPage() {
  const { bookingId = "" } = useParams<{ bookingId: string }>()
  const { user } = useAuth()
  const [detailState, setDetailState] = useState<BookingDetailsState>({
    status: "loading",
    data: null,
    message: "",
  })
  const [draftStatus, setDraftStatus] = useState<BookingStatus>("pending")
  const [isSavingStatus, setIsSavingStatus] = useState(false)

  const textColorPrimary = useColorModeValue("secondaryGray.900", "white")
  const textColorSecondary = useColorModeValue("secondaryGray.600", "secondaryGray.400")
  const subtleBorder = useColorModeValue("secondaryGray.200", "whiteAlpha.100")
  const tileBg = useColorModeValue("secondaryGray.300", "navy.700")

  useEffect(() => {
    if (!bookingId) {
      setDetailState({
        status: "error",
        data: null,
        message: "Booking was not found.",
      })
      return
    }

    const controller = new AbortController()

    setDetailState({
      status: "loading",
      data: null,
      message: "",
    })

    void getBookingDetail(bookingId, controller.signal)
      .then((data) => {
        setDetailState({
          status: "success",
          data,
          message: "",
        })
        setDraftStatus(data.status)
      })
      .catch((error) => {
        if (controller.signal.aborted) {
          return
        }

        setDetailState({
          status: "error",
          data: null,
          message: error instanceof Error ? error.message : "Failed to load booking.",
        })
      })

    return () => controller.abort()
  }, [bookingId])

  const detail = detailState.data
  const statusTheme = detail ? getBookingStatusTheme(detail.status) : getBookingStatusTheme("pending")
  const timeline = useMemo(() => (detail ? getBookingTimeline(detail) : []), [detail])
  const adminStatusOptions = useMemo(
    () =>
      statusOptions.map((status) => ({
        value: status,
        label: getBookingStatusLabel(status),
      })),
    [],
  )

  async function handleStatusSave() {
    if (!detail || draftStatus === detail.status) {
      return
    }

    try {
      setIsSavingStatus(true)
      const updatedDetail = await updateBookingStatus(detail.id, draftStatus)
      setDetailState({
        status: "success",
        data: updatedDetail,
        message: "",
      })
      setDraftStatus(updatedDetail.status)
    } catch (error) {
      setDetailState((current) => ({
        ...current,
        message: error instanceof Error ? error.message : "Failed to update status.",
      }))
    } finally {
      setIsSavingStatus(false)
    }
  }

  if (detailState.status === "loading") {
    return (
      <Flex minH="55vh" align="center" justify="center">
        <Spinner color="brand.400" thickness="4px" speed="0.65s" size="xl" />
      </Flex>
    )
  }

  if (!detail || detailState.status === "error") {
    return (
      <Card p="24px">
        <Text color={textColorPrimary} fontWeight="700" fontSize="xl" mb="8px">
          Booking Details
        </Text>
        <Text color={textColorSecondary} mb="18px">
          {detailState.message || "Failed to load booking."}
        </Text>
        <Button as={RouterLink} to="/dashboard/profile" variant="brand">
          Back to profile
        </Button>
      </Card>
    )
  }

  return (
    <Flex direction="column" gap="20px">
      <Button
        as={RouterLink}
        to={user?.role === "admin" ? "/dashboard/admin/bookings" : "/dashboard/profile"}
        leftIcon={<Icon as={MdArrowBack} />}
        variant="light"
        w="fit-content"
      >
        {user?.role === "admin"
          ? "Back to bookings"
          : "Back to profile"}
      </Button>

      <Grid templateColumns={{ base: "1fr", xl: "1.65fr 1fr" }} gap="20px" alignItems="start">
        <Flex direction="column" gap="20px">
          <Card p="0" overflow="hidden">
            <Box bg={statusTheme.gradient} px={{ base: "20px", md: "28px" }} py={{ base: "24px", md: "28px" }}>
              <Flex justify="space-between" align={{ base: "flex-start", md: "center" }} gap="16px" direction={{ base: "column", md: "row" }}>
                <Box>
                  <Text color="white" fontWeight="900" fontSize={{ base: "3xl", md: "4xl" }} lineHeight="1.05" mb="8px">
                    {detail.referenceCode}
                  </Text>
                  <Text color="whiteAlpha.800" fontSize="md">
                    {formatBookingDate(detail.createdAt, true)}
                  </Text>
                </Box>
                <Box
                  px="14px"
                  py="8px"
                  borderRadius="999px"
                  bg="rgba(255,255,255,0.16)"
                  border="1px solid rgba(255,255,255,0.22)"
                >
                  <Text color="white" fontSize="sm" fontWeight="700">
                    {getBookingStatusLabel(detail.status)}
                  </Text>
                </Box>
              </Flex>

              <Text color="whiteAlpha.900" fontSize="md" maxW="680px" mt="18px" lineHeight="1.7">
                {detail.statusNote}
              </Text>

              <Grid templateColumns={{ base: "1fr", md: "repeat(3, 1fr)" }} gap="14px" mt="22px">
                <Box bg="rgba(255,255,255,0.1)" borderRadius="18px" px="16px" py="14px">
                  <Text color="whiteAlpha.700" fontSize="xs" textTransform="uppercase" letterSpacing="0.08em" mb="6px">
                    Vehicle
                  </Text>
                  <Text color="white" fontWeight="700">
                    {detail.vehicleName}
                  </Text>
                </Box>
                <Box bg="rgba(255,255,255,0.1)" borderRadius="18px" px="16px" py="14px">
                  <Text color="whiteAlpha.700" fontSize="xs" textTransform="uppercase" letterSpacing="0.08em" mb="6px">
                    Rental Window
                  </Text>
                  <Text color="white" fontWeight="700">
                    {formatBookingDateRange(detail.pickupDate, detail.dropoffDate)}
                  </Text>
                </Box>
                <Box bg="rgba(255,255,255,0.1)" borderRadius="18px" px="16px" py="14px">
                  <Text color="whiteAlpha.700" fontSize="xs" textTransform="uppercase" letterSpacing="0.08em" mb="6px">
                    Amount
                  </Text>
                  <Text color="white" fontWeight="800">
                    {formatUsd(detail.totalAmountUsd)}
                  </Text>
                </Box>
              </Grid>
            </Box>
          </Card>

          <Card p={{ base: "18px", md: "22px" }}>
            <Text color={textColorPrimary} fontWeight="800" fontSize="xl" mb="18px">
              Booking Summary
            </Text>

            <Flex
              direction={{ base: "column", md: "row" }}
              align={{ base: "flex-start", md: "center" }}
              gap="18px"
              pb="18px"
              borderBottom="1px solid"
              borderColor={subtleBorder}
            >
              <Box overflow="hidden" borderRadius="20px" minW={{ base: "100%", md: "220px" }} w={{ base: "100%", md: "220px" }} h="150px">
                <Image
                  src={detail.vehicleImage || "/dashboard-assets/profile/project-1.png"}
                  alt={detail.vehicleImageAlt || detail.vehicleName}
                  w="100%"
                  h="100%"
                  objectFit="cover"
                />
              </Box>

              <Box flex="1" minW="0">
                <Text color={textColorPrimary} fontWeight="800" fontSize="2xl" mb="6px">
                  {detail.vehicleName}
                </Text>
                <Text color={textColorSecondary} fontSize="sm" mb="14px">
                  {[detail.vehicleBrand, detail.vehicleCategory, detail.transmission].filter(Boolean).join(" / ")}
                </Text>
                <Grid templateColumns={{ base: "1fr", md: "repeat(3, 1fr)" }} gap="12px">
                  <Box bg={tileBg} borderRadius="18px" px="14px" py="12px">
                    <Text color={textColorSecondary} fontSize="xs" mb="6px">
                      Rate / day
                    </Text>
                    <Text color={textColorPrimary} fontWeight="700">
                      {formatUsd(detail.dailyRateUsd)}
                    </Text>
                  </Box>
                  <Box bg={tileBg} borderRadius="18px" px="14px" py="12px">
                    <Text color={textColorSecondary} fontSize="xs" mb="6px">
                      Rental days
                    </Text>
                    <Text color={textColorPrimary} fontWeight="700">
                      {detail.rentalDays}
                    </Text>
                  </Box>
                  <Box bg={tileBg} borderRadius="18px" px="14px" py="12px">
                    <Text color={textColorSecondary} fontSize="xs" mb="6px">
                      Total
                    </Text>
                    <Text color={textColorPrimary} fontWeight="800">
                      {formatUsd(detail.totalAmountUsd)}
                    </Text>
                  </Box>
                </Grid>
              </Box>
            </Flex>

            <Grid templateColumns={{ base: "1fr", md: "1fr auto" }} gap="18px" pt="18px">
              <Box>
                <Text color={textColorPrimary} fontWeight="700" mb="8px">
                  Note
                </Text>
                <Text color={textColorSecondary} lineHeight="1.7">
                  {detail.statusNote}
                </Text>
              </Box>
              <Box minW={{ base: "100%", md: "240px" }}>
                <Flex justify="space-between" py="8px" borderBottom="1px solid" borderColor={subtleBorder}>
                  <Text color={textColorSecondary}>Booking total</Text>
                  <Text color={textColorPrimary} fontWeight="700">{formatUsd(detail.totalAmountUsd)}</Text>
                </Flex>
                {detail.promoDiscountUsd > 0 ? (
                  <Flex justify="space-between" py="8px" borderBottom="1px solid" borderColor={subtleBorder}>
                    <Text color={textColorSecondary}>Promo {detail.promoCode}</Text>
                    <Text color={textColorPrimary} fontWeight="700">-{formatUsd(detail.promoDiscountUsd)}</Text>
                  </Flex>
                ) : null}
                <Flex justify="space-between" py="8px" borderBottom="1px solid" borderColor={subtleBorder}>
                  <Text color={textColorSecondary}>Paid to date</Text>
                  <Text color={textColorPrimary} fontWeight="700">$0</Text>
                </Flex>
                <Flex justify="space-between" pt="12px">
                  <Text color={textColorPrimary} fontWeight="700">Amount due</Text>
                  <Text color={textColorPrimary} fontWeight="900">{formatUsd(detail.totalAmountUsd)}</Text>
                </Flex>
              </Box>
            </Grid>
          </Card>

          <Card p={{ base: "18px", md: "22px" }}>
            <Text color={textColorPrimary} fontWeight="800" fontSize="xl" mb="18px">
              Customer & Trip Details
            </Text>

            <Grid templateColumns={{ base: "1fr", md: "repeat(2, 1fr)" }} gap="14px">
              {[
                { label: "Customer", value: detail.fullName },
                { label: "Email", value: detail.email || "member@luxerra.com" },
                { label: "Phone", value: detail.phone || "–" },
                { label: "Membership", value: getLoyaltyLabel(detail.loyaltyTier) },
                { label: "Luxerra Orders", value: String(detail.orderCount) },
                { label: "Pickup / Return", value: formatBookingDateRange(detail.pickupDate, detail.dropoffDate) },
              ].map((item) => (
                <Box key={item.label} bg={tileBg} borderRadius="18px" px="16px" py="14px" border="1px solid" borderColor={subtleBorder}>
                  <Text color={textColorSecondary} fontSize="xs" mb="6px" textTransform="uppercase" letterSpacing="0.06em">
                    {item.label}
                  </Text>
                  <Text color={textColorPrimary} fontWeight="700">
                    {item.value}
                  </Text>
                </Box>
              ))}
            </Grid>
          </Card>
        </Flex>

        <Flex direction="column" gap="20px">
          <Card p={{ base: "18px", md: "22px" }}>
            <Text color={textColorPrimary} fontWeight="800" fontSize="xl" mb="20px">
              Order Status
            </Text>

            <Flex direction="column" gap="18px" position="relative">
              {timeline.map((step, index) => {
                const icon = timelineIcons[step.key as keyof typeof timelineIcons] || MdCheckCircle
                const isHighlighted = step.state === "completed" || step.state === "current"
                const iconBg =
                  step.state === "cancelled"
                    ? "rgba(255, 92, 122, 0.14)"
                    : isHighlighted
                      ? statusTheme.bg
                      : "whiteAlpha.50"
                const iconColor =
                  step.state === "cancelled"
                    ? "#FF9CB2"
                    : isHighlighted
                      ? statusTheme.text
                      : textColorSecondary

                return (
                  <Flex key={step.key} gap="14px" position="relative" align="flex-start">
                    {index < timeline.length - 1 ? (
                      <Box
                        position="absolute"
                        left="19px"
                        top="42px"
                        h="calc(100% + 10px)"
                        borderLeft="1.5px dashed"
                        borderColor={isHighlighted ? statusTheme.border : "whiteAlpha.200"}
                      />
                    ) : null}
                    <Flex
                      align="center"
                      justify="center"
                      minW="40px"
                      w="40px"
                      h="40px"
                      borderRadius="999px"
                      bg={iconBg}
                      border="1px solid"
                      borderColor={step.state === "cancelled" ? "rgba(255, 92, 122, 0.24)" : isHighlighted ? statusTheme.border : subtleBorder}
                      zIndex="1"
                    >
                      <Icon as={icon} color={iconColor} boxSize="20px" />
                    </Flex>
                    <Box pb="12px">
                      <Text color={textColorPrimary} fontWeight="700" mb="2px">
                        {step.label}
                      </Text>
                      <Text color={textColorSecondary} fontSize="sm" mb="4px">
                        {step.description}
                      </Text>
                      <Text color={step.state === "current" ? statusTheme.text : textColorSecondary} fontSize="sm" fontWeight="600">
                        {step.date}
                      </Text>
                    </Box>
                  </Flex>
                )
              })}
            </Flex>
          </Card>

          {user?.role === "admin" ? (
            <Card p={{ base: "18px", md: "22px" }}>
              <Text color={textColorPrimary} fontWeight="800" fontSize="xl" mb="8px">
                Admin Status Control
              </Text>
              <Text color={textColorSecondary} fontSize="sm" mb="18px">
                An admin can update this booking status. After saving, the customer will see the new state on their booking page.
              </Text>

              <DashboardSelect<BookingStatus>
                value={draftStatus}
                onChange={setDraftStatus}
                options={adminStatusOptions}
                mb="14px"
              />

              <Button
                variant="brand"
                w="100%"
                onClick={handleStatusSave}
                isLoading={isSavingStatus}
              >
                Save status
              </Button>

              {detailState.message ? (
                <Text color={textColorSecondary} fontSize="sm" mt="12px">
                  {detailState.message}
                </Text>
              ) : null}
            </Card>
          ) : null}
        </Flex>
      </Grid>
    </Flex>
  )
}
