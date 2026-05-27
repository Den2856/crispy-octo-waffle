import { Box, Button, Drawer, DrawerBody, DrawerCloseButton, DrawerContent, DrawerFooter, DrawerHeader, DrawerOverlay, Flex, Grid, Icon, Spinner, Text, useColorModeValue, useToken, } from "@chakra-ui/react"
import { useEffect, useMemo, useState, type DragEvent } from "react"
import { Link as RouterLink } from "react-router-dom"
import { MdArrowBack, MdArrowForward, MdCalendarMonth, MdCheckCircle, MdChevronLeft, MdChevronRight, MdDirectionsCar, MdFilterAlt, MdManageAccounts, } from "react-icons/md"
import { getBookingCalendar, updateBookingSchedule, updateBookingStatus } from "../../api/bookings"
import { useAuth } from "../../context/Auth"
import type { BookingCalendarData, BookingCalendarItem, BookingDetail, BookingStatus } from "../../types/booking"
import Card from "../components/Card"
import { DashboardSelect } from "../components/inputs"
import { addCalendarDays, addCalendarMonths, bookingOverlapsMonth, formatCalendarCompactDate, formatCalendarDayLabel, formatCalendarMonthLabel, formatTimelineMonthDay, getCalendarWeekSegments, getCalendarWeeks, isDateInCurrentMonth, isSameCalendarDay, } from "../utils/calendar"
import { formatBookingDateRange, getBookingStatusLabel, getBookingStatusTheme, } from "../utils/bookings"
import { formatUsd } from "../utils/loyalty"

type CalendarPageState = {
  status: "loading" | "success" | "error"
  data: BookingCalendarData | null
  message: string
}

type StatusFilter = BookingStatus | "all"
type CalendarFeedback = {
  tone: "error" | "success"
  text: string
}

const statusOptions: BookingStatus[] = [
  "pending",
  "confirmed",
  "prepared",
  "active",
  "completed",
  "cancelled",
]

const weekDayLabels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
const movableStatuses: BookingStatus[] = ["pending", "confirmed", "prepared"]

function isMovableBookingStatus(status: BookingStatus) {
  return movableStatuses.includes(status)
}

function Sparkline({
  values,
  stroke,
}: {
  values: number[]
  stroke: string
}) {
  const safeValues = values.length ? values : [0]
  const maxValue = Math.max(...safeValues, 1)

  const points = safeValues.map((value, index) => {
    const x = safeValues.length === 1 ? 120 : (index / (safeValues.length - 1)) * 240
    const y = 88 - (value / maxValue) * 70
    return `${x},${y}`
  })

  return (
    <Box as="svg" viewBox="0 0 240 92" w="100%" h="92px">
      <polyline
        fill="none"
        stroke={stroke}
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points.join(" ")}
      />
    </Box>
  )
}

function TimelineCardItem({
  booking,
  isSelected,
  isAdmin,
  onClick,
}: {
  booking: BookingCalendarItem
  isSelected: boolean
  isAdmin: boolean
  onClick: () => void
}) {
  const defaultBg = useColorModeValue("secondaryGray.300", "whiteAlpha.50")
  const defaultTextColor = useColorModeValue("secondaryGray.900", "white")
  const subtleText = useColorModeValue("secondaryGray.600", "secondaryGray.400")
  const statusTheme = getBookingStatusTheme(booking.status)
  const dateParts = formatTimelineMonthDay(booking.pickupDate)

  return (
    <Flex
      as="button"
      type="button"
      onClick={onClick}
      align="center"
      gap="14px"
      p="14px"
      borderRadius="24px"
      bg={isSelected ? statusTheme.gradient : defaultBg}
      color={isSelected ? "white" : defaultTextColor}
      textAlign="left"
      transition="transform 0.2s ease, box-shadow 0.2s ease"
      _hover={{
        transform: "translateY(-1px)",
        boxShadow: "0px 18px 32px rgba(112, 144, 176, 0.14)",
      }}
    >
      <Flex
        direction="column"
        align="center"
        justify="center"
        minW="58px"
        h="58px"
        borderRadius="18px"
        bg={isSelected ? "rgba(255,255,255,0.18)" : "whiteAlpha.500"}
      >
        <Text fontSize="xs" fontWeight="700" textTransform="uppercase">
          {dateParts.weekday}
        </Text>
        <Text fontSize="3xl" lineHeight="0.9" fontWeight="900">
          {dateParts.day}
        </Text>
      </Flex>

      <Box flex="1" minW="0">
        <Text fontWeight="800" fontSize="md" noOfLines={2}>
          {booking.vehicleName}
        </Text>
        <Text
          mt="4px"
          fontSize="sm"
          color={isSelected ? "whiteAlpha.800" : subtleText}
          noOfLines={2}
        >
          {isAdmin ? `${booking.fullName} • ${getBookingStatusLabel(booking.status)}` : getBookingStatusLabel(booking.status)}
        </Text>
        <Text
          mt="2px"
          fontSize="sm"
          color={isSelected ? "whiteAlpha.900" : subtleText}
        >
          {formatBookingDateRange(booking.pickupDate, booking.dropoffDate)}
        </Text>
      </Box>

      <Icon as={MdArrowForward} boxSize="18px" flexShrink={0} color={isSelected ? "white" : subtleText} />
    </Flex>
  )
}

export default function CalendarPage() {

  const { user } = useAuth()
  const isAdmin = user?.role === "admin"
  const [viewDate, setViewDate] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1))
  const [state, setState] = useState<CalendarPageState>({ status: "loading", data: null, message: "",})
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(null)
  const [draftStatus, setDraftStatus] = useState<BookingStatus>("pending")
  const [isSavingStatus, setIsSavingStatus] = useState(false)
  const [isRescheduling, setIsRescheduling] = useState(false)
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all")
  const [memberFilter, setMemberFilter] = useState("all")
  const [feedback, setFeedback] = useState<CalendarFeedback | null>(null)
  const [draggedBookingId, setDraggedBookingId] = useState<string | null>(null)
  const [dragPreviewDate, setDragPreviewDate] = useState<Date | null>(null)

  const textColorPrimary = useColorModeValue("secondaryGray.900", "white")
  const textColorSecondary = useColorModeValue("secondaryGray.600", "secondaryGray.400")
  const subtleBorder = useColorModeValue("secondaryGray.200", "whiteAlpha.100")
  const mutedSurface = useColorModeValue("secondaryGray.300", "navy.700")
  const calendarCellBg = useColorModeValue("rgba(255,255,255,0.64)", "rgba(17, 28, 68, 0.4)")
  const calendarGridBorder = useColorModeValue("rgba(135, 140, 189, 0.24)", "rgba(255,255,255,0.08)")
  const activeDayBg = useColorModeValue("brand.400", "brand.400")
  const [sparklineColor] = useToken("colors", ["brand.500", "brand.200"])

  useEffect(() => {
    const controller = new AbortController()

    setState({
      status: "loading",
      data: null,
      message: "",
    })

    void getBookingCalendar(controller.signal)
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
          data: null,
          message: error instanceof Error ? error.message : "Failed to load booking calendar.",
        })
      })

    return () => controller.abort()
  }, [])

  const memberOptions = useMemo(() => {
    if (!isAdmin || !state.data) {
      return []
    }

    return Array.from(
      new Map(
        state.data.bookings.map((booking) => [
          `${booking.fullName}::${booking.email}`,
          {
            value: `${booking.fullName}::${booking.email}`,
            label: booking.email ? `${booking.fullName} • ${booking.email}` : booking.fullName,
          },
        ]),
      ).values(),
    )
  }, [isAdmin, state.data])

  const statusFilterOptions = useMemo(
    () => [
      { value: "all" as const, label: "All Statuses" },
      ...statusOptions.map((status) => ({
        value: status,
        label: getBookingStatusLabel(status),
      })),
    ],
    [],
  )

  const adminStatusOptions = useMemo(
    () =>
      statusOptions.map((status) => ({
        value: status,
        label: getBookingStatusLabel(status),
      })),
    [],
  )

  const filteredBookings = useMemo(() => {
    const bookings = state.data?.bookings || []

    return bookings.filter((booking) => {
      if (statusFilter !== "all" && booking.status !== statusFilter) {
        return false
      }

      if (isAdmin && memberFilter !== "all") {
        return `${booking.fullName}::${booking.email}` === memberFilter
      }

      return true
    })
  }, [isAdmin, memberFilter, state.data?.bookings, statusFilter])

  const monthBookings = useMemo(
    () => filteredBookings.filter((booking) => bookingOverlapsMonth(booking, viewDate)),
    [filteredBookings, viewDate],
  )

  const timelineBookings = useMemo(() => {
    return [...monthBookings]
      .sort((left, right) => new Date(left.pickupDate).getTime() - new Date(right.pickupDate).getTime())
      .slice(0, 4)
  }, [monthBookings])

  useEffect(() => {
    if (!selectedBookingId) {
      return
    }

    if (!filteredBookings.some((booking) => booking.id === selectedBookingId)) {
      setSelectedBookingId(null)
    }
  }, [filteredBookings, selectedBookingId])

  const weeks = useMemo(() => getCalendarWeeks(viewDate), [viewDate])
  const segmentsByWeek = useMemo(() => getCalendarWeekSegments(monthBookings, weeks), [monthBookings, weeks])
  const selectedBooking = useMemo(
    () => filteredBookings.find((booking) => booking.id === selectedBookingId) || null,
    [filteredBookings, selectedBookingId],
  )
  const draggedBooking = useMemo(
    () => state.data?.bookings.find((booking) => booking.id === draggedBookingId) || null,
    [draggedBookingId, state.data?.bookings],
  )
  const dragPreviewEndDate = useMemo(
    () => (draggedBooking && dragPreviewDate ? addCalendarDays(dragPreviewDate, draggedBooking.rentalDays) : null),
    [dragPreviewDate, draggedBooking],
  )

  useEffect(() => {
    if (!selectedBooking) {
      return
    }

    setDraftStatus(selectedBooking.status)
  }, [selectedBooking])

  const previousMonthDate = useMemo(() => addCalendarMonths(viewDate, -1), [viewDate])
  const completedCount = monthBookings.filter((booking) => booking.status === "completed").length
  const previousCompletedCount = filteredBookings.filter(
    (booking) =>
      booking.status === "completed" && bookingOverlapsMonth(booking, previousMonthDate),
  ).length
  const completedDelta =
    previousCompletedCount === 0
      ? completedCount > 0
        ? 100
        : 0
      : Math.round(((completedCount - previousCompletedCount) / previousCompletedCount) * 100)
  const weeklyLoad = segmentsByWeek.map((segments) => segments.length)

  function applyBookingDetailUpdate(updatedDetail: BookingDetail) {
    setState((current) => {
      if (!current.data) {
        return current
      }

      return {
        ...current,
        data: {
          ...current.data,
          bookings: current.data.bookings.map((booking) =>
            booking.id === updatedDetail.id
              ? {
                  ...booking,
                  vehicleSlug: updatedDetail.vehicleSlug,
                  vehicleName: updatedDetail.vehicleName,
                  pickupDate: updatedDetail.pickupDate,
                  dropoffDate: updatedDetail.dropoffDate,
                  rentalDays: updatedDetail.rentalDays,
                  totalAmountUsd: updatedDetail.totalAmountUsd,
                  status: updatedDetail.status,
                }
              : booking,
          ),
        },
      }
    })
  }

  async function handleStatusSave() {
    if (!selectedBooking || !isAdmin || draftStatus === selectedBooking.status) {
      return
    }

    try {
      setIsSavingStatus(true)
      const updatedDetail = await updateBookingStatus(selectedBooking.id, draftStatus)
      applyBookingDetailUpdate(updatedDetail)
      setDraftStatus(updatedDetail.status)
      setFeedback({
        tone: "success",
        text: `Reservation ${updatedDetail.referenceCode} status updated.`,
      })
    } catch (error) {
      setFeedback({
        tone: "error",
        text: error instanceof Error ? error.message : "Failed to update booking status.",
      })
    } finally {
      setIsSavingStatus(false)
    }
  }

  async function handleBookingDrop(targetDate: Date) {
    if (!isAdmin || !draggedBooking || !isMovableBookingStatus(draggedBooking.status)) {
      setDraggedBookingId(null)
      setDragPreviewDate(null)
      return
    }

    const nextPickupDate = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate())
    const currentPickupDate = new Date(draggedBooking.pickupDate)

    if (isSameCalendarDay(currentPickupDate, nextPickupDate)) {
      setDraggedBookingId(null)
      setDragPreviewDate(null)
      return
    }

    try {
      setIsRescheduling(true)
      const updatedDetail = await updateBookingSchedule(
        draggedBooking.id,
        nextPickupDate.toISOString(),
        addCalendarDays(nextPickupDate, draggedBooking.rentalDays).toISOString(),
      )
      applyBookingDetailUpdate(updatedDetail)
      setSelectedBookingId(updatedDetail.id)
      setFeedback({
        tone: "success",
        text: `Reservation ${updatedDetail.referenceCode} moved to ${formatCalendarCompactDate(updatedDetail.pickupDate)}.`,
      })
    } catch (error) {
      setFeedback({
        tone: "error",
        text: error instanceof Error ? error.message : "Failed to reschedule reservation.",
      })
    } finally {
      setIsRescheduling(false)
      setDraggedBookingId(null)
      setDragPreviewDate(null)
    }
  }

  if (state.status === "loading") {
    return (
      <Flex minH="55vh" align="center" justify="center">
        <Spinner color="brand.400" thickness="4px" speed="0.65s" size="xl" />
      </Flex>
    )
  }

  if (!state.data || state.status === "error") {
    return (
      <Card p="24px">
        <Text color={textColorPrimary} fontWeight="800" fontSize="2xl" mb="8px">
          Calendar
        </Text>
        <Text color={textColorSecondary}>
          {state.message || "Failed to load calendar."}
        </Text>
      </Card>
    )
  }

  return (
    <Flex direction="column" gap="20px">
      <Card p={{ base: "18px", md: "22px" }}>
        <Text color={textColorPrimary} fontWeight="800" fontSize="2xl" mb="8px">
          Calendar
        </Text>
        <Text color={textColorSecondary} maxW="860px">
          {isAdmin
            ? "Track every Luxerra reservation on a shared monthly calendar, filter by member, and update reservation status directly from the schedule."
            : "Track your Luxerra bookings on a shared monthly calendar and open each reservation to review its current status and travel window."}
        </Text>
      </Card>

      {feedback ? (
        <Card
          p={{ base: "16px", md: "18px" }}
          border="1px solid"
          borderColor={feedback.tone === "error" ? "red.200" : "green.200"}
        >
          <Text color={feedback.tone === "error" ? "red.400" : "green.400"} fontWeight="700">
            {feedback.text}
          </Text>
        </Card>
      ) : null}

      {isAdmin ? (
        <Card p={{ base: "18px", md: "22px" }}>
          <Flex
            direction={{ base: "column", lg: "row" }}
            align={{ base: "stretch", lg: "center" }}
            justify="space-between"
            gap="14px"
          >
            <Flex align="center" gap="12px">
              <Flex align="center" justify="center" w="44px" h="44px" borderRadius="16px" bg={mutedSurface}>
                <Icon as={MdFilterAlt} color="brand.400" boxSize="22px" />
              </Flex>
              <Box>
                <Text color={textColorPrimary} fontWeight="800">
                  Admin Distribution Filters
                </Text>
                <Text color={textColorSecondary} fontSize="sm">
                  Filter the calendar by member or reservation status, then drag a reservation inside the month grid to move the booking dates.
                </Text>
              </Box>
            </Flex>

            <Flex direction={{ base: "column", md: "row" }} justifyContent="end" gap="12px"  minW={{ lg: "440px" }}>
              <DashboardSelect
                value={memberFilter}
                onChange={setMemberFilter}
                options={[{ value: "all", label: "All Members" }, ...memberOptions]}
              />

              <DashboardSelect<StatusFilter>
                value={statusFilter}
                onChange={setStatusFilter}
                options={statusFilterOptions}
              />
            </Flex>
          </Flex>
        </Card>
      ) : null}

      <Grid templateColumns={{ base: "1fr", xl: "320px minmax(0, 1fr)" }} gap="20px" alignItems="start">
        <Flex direction="column" gap="20px">
          <Card p={{ base: "18px", md: "20px" }}>
            <Text color={textColorPrimary} fontWeight="800" fontSize="2xl" mb="6px">
              Timeline
            </Text>
            <Text color={textColorSecondary} mb="18px">
              {isAdmin
                ? "See user reservations scheduled in the current month."
                : "See your reservations scheduled in the current month."}
            </Text>

            <Flex direction="column" gap="12px">
              {timelineBookings.length ? (
                timelineBookings.map((booking) => (
                  <TimelineCardItem
                    key={booking.id}
                    booking={booking}
                    isAdmin={isAdmin}
                    isSelected={selectedBookingId === booking.id}
                    onClick={() => setSelectedBookingId(booking.id)}
                  />
                ))
              ) : (
                <Box border="1px dashed" borderColor={subtleBorder} borderRadius="24px" p="18px">
                  <Text color={textColorPrimary} fontWeight="700" mb="4px">
                    No reservations in this month
                  </Text>
                  <Text color={textColorSecondary} fontSize="sm">
                    Move to another month or change filters to inspect more calendar activity.
                  </Text>
                </Box>
              )}
            </Flex>
          </Card>

          <Card p={{ base: "18px", md: "20px" }}>
            <Text color={textColorPrimary} fontWeight="800" fontSize="2xl" mb="6px">
              {isAdmin ? "Completed Reservations" : "Completed Trips"}
            </Text>
            <Text color={completedDelta >= 0 ? "green.500" : "red.500"} fontSize="sm" fontWeight="700" mb="18px">
              {completedDelta >= 0 ? "+" : ""}
              {completedDelta}% since last month
            </Text>

            <Flex align="end" justify="space-between" mb="18px">
              <Box>
                <Text color={textColorSecondary} fontSize="sm" mb="4px">
                  This month
                </Text>
                <Text color={textColorPrimary} fontWeight="900" fontSize="4xl" lineHeight="0.95">
                  {completedCount}
                </Text>
              </Box>
              <Flex align="center" justify="center" w="52px" h="52px" borderRadius="18px" bg={mutedSurface}>
                <Icon as={MdCheckCircle} color="brand.400" boxSize="26px" />
              </Flex>
            </Flex>

            <Sparkline values={weeklyLoad} stroke={sparklineColor} />
          </Card>
        </Flex>

        <Card p={{ base: "18px", md: "20px" }}>
          <Flex
            direction={{ base: "column", md: "row" }}
            align={{ base: "flex-start", md: "center" }}
            justify="space-between"
            gap="14px"
            mb="18px"
          >
            <Box>
              <Text color={textColorPrimary} fontWeight="800" fontSize="2xl" mb="4px">
                Calendar
              </Text>
              <Text color={textColorSecondary}>{formatCalendarMonthLabel(viewDate)}</Text>
            </Box>

            <Flex align="center" gap="10px">
              <Button variant="light" leftIcon={<Icon as={MdChevronLeft} />} onClick={() => setViewDate((current) => addCalendarMonths(current, -1))}>
                Prev
              </Button>
              <Button variant="light" onClick={() => setViewDate(new Date(new Date().getFullYear(), new Date().getMonth(), 1))}>
                Today
              </Button>
              <Button variant="light" rightIcon={<Icon as={MdChevronRight} />} onClick={() => setViewDate((current) => addCalendarMonths(current, 1))}>
                Next
              </Button>
            </Flex>
          </Flex>

          <Grid templateColumns="repeat(7, minmax(0, 1fr))" borderTop="1px solid" borderLeft="1px solid" borderColor={calendarGridBorder}>
            {weekDayLabels.map((label) => (
              <Flex
                key={label}
                align="center"
                justify="center"
                h="42px"
                borderRight="1px solid"
                borderBottom="1px solid"
                borderColor={calendarGridBorder}
                bg={calendarCellBg}
              >
                <Text color={textColorPrimary} fontWeight="700" fontSize="sm">
                  {label}
                </Text>
              </Flex>
            ))}
          </Grid>

          <Flex direction="column" borderLeft="1px solid" borderRight="1px solid" borderBottom="1px solid" borderColor={calendarGridBorder}>
            {weeks.map((week, weekIndex) => {
              const segments = segmentsByWeek[weekIndex]
              const maxSlot = Math.max(-1, ...segments.map((segment) => segment.slot))
              const rowHeight = 112 + Math.max(0, maxSlot) * 28
              const today = new Date()

              return (
                <Box
                  key={week[0].toISOString()}
                  position="relative"
                  minH={`${rowHeight}px`}
                  borderBottom={weekIndex === weeks.length - 1 ? "0px" : "1px solid"}
                  borderColor={calendarGridBorder}
                  overflow="hidden"
                >
                  <Grid templateColumns="repeat(7, minmax(0, 1fr))" minH={`${rowHeight}px`}>
                    {week.map((day, dayIndex) => {
                      const isCurrentMonth = isDateInCurrentMonth(day, viewDate)
                      const isToday = isSameCalendarDay(day, today)
                      const isDragPreviewing =
                        Boolean(draggedBooking && dragPreviewDate && dragPreviewEndDate) &&
                        day.getTime() >= dragPreviewDate!.getTime() &&
                        day.getTime() < dragPreviewEndDate!.getTime()

                      return (
                        <Box
                          key={day.toISOString()}
                          position="relative"
                          borderRight={dayIndex === 6 ? "0px" : "1px solid"}
                          borderColor={calendarGridBorder}
                          bg={isDragPreviewing ? "rgba(117, 81, 255, 0.14)" : calendarCellBg}
                          px="12px"
                          py="10px"
                          onDragOver={(event) => {
                            if (!isAdmin || !draggedBooking || !isMovableBookingStatus(draggedBooking.status) || isRescheduling) {
                              return
                            }

                            event.preventDefault()
                            event.dataTransfer.dropEffect = "move"
                            setDragPreviewDate(new Date(day.getFullYear(), day.getMonth(), day.getDate()))
                          }}
                          onDrop={(event) => {
                            if (!isAdmin) {
                              return
                            }

                            event.preventDefault()
                            void handleBookingDrop(new Date(day.getFullYear(), day.getMonth(), day.getDate()))
                          }}
                        >
                          <Flex justify="flex-end">
                            <Flex
                              align="center"
                              justify="center"
                              w="30px"
                              h="30px"
                              borderRadius="999px"
                              bg={isToday ? activeDayBg : "transparent"}
                            >
                              <Text
                                color={isToday ? "white" : isCurrentMonth ? textColorPrimary : textColorSecondary}
                                opacity={isCurrentMonth ? 1 : 0.45}
                                fontWeight={isToday ? "800" : "600"}
                                fontSize="sm"
                              >
                                {formatCalendarDayLabel(day)}
                              </Text>
                            </Flex>
                          </Flex>
                        </Box>
                      )
                    })}
                  </Grid>

                  {segments.map((segment) => {
                    const statusTheme = getBookingStatusTheme(segment.booking.status)

                    return (
                      <Box
                        key={`${segment.booking.id}-${segment.startColumn}-${segment.slot}`}
                        as="button"
                        type="button"
                        onClick={() => setSelectedBookingId(segment.booking.id)}
                        position="absolute"
                        left={`calc((100% / 7) * ${segment.startColumn} + 6px)`}
                        top={`${44 + segment.slot * 30}px`}
                        width={`calc((100% / 7) * ${segment.span} - 12px)`}
                        minH="26px"
                        px="10px"
                        py="5px"
                        borderRadius="12px"
                        bg={statusTheme.gradient}
                        color="white"
                        textAlign="left"
                        boxShadow="0px 18px 32px rgba(17, 28, 68, 0.16)"
                        overflow="hidden"
                        transition="transform 0.18s ease"
                        _hover={{ transform: "translateY(-1px)" }}
                        draggable={isAdmin && isMovableBookingStatus(segment.booking.status) && !isRescheduling}
                        cursor={isAdmin && isMovableBookingStatus(segment.booking.status) ? "grab" : "pointer"}
                        opacity={draggedBookingId === segment.booking.id ? 0.58 : 1}
                        onDragStart={(event: DragEvent<HTMLDivElement>) => {
                          if (!isAdmin || !isMovableBookingStatus(segment.booking.status) || isRescheduling) {
                            event.preventDefault()
                            return
                          }

                          event.dataTransfer.effectAllowed = "move"
                          event.dataTransfer.setData("text/plain", segment.booking.id)
                          setDraggedBookingId(segment.booking.id)
                          setDragPreviewDate(new Date(segment.booking.pickupDate))
                          setFeedback(null)
                        }}
                        onDragEnd={() => {
                          setDraggedBookingId(null)
                          setDragPreviewDate(null)
                        }}
                      >
                        <Text fontSize="xs" fontWeight="800" noOfLines={1}>
                          {segment.booking.vehicleName}
                        </Text>
                        <Text fontSize="10px" color="whiteAlpha.900" noOfLines={1}>
                          {isAdmin ? segment.booking.fullName : getBookingStatusLabel(segment.booking.status)}
                        </Text>
                      </Box>
                    )
                  })}
                </Box>
              )
            })}
          </Flex>
        </Card>
      </Grid>

      <Drawer isOpen={Boolean(selectedBooking)} placement="right" onClose={() => setSelectedBookingId(null)} size="sm">
        <DrawerOverlay />
        <DrawerContent>
          <DrawerCloseButton />
          <DrawerHeader borderBottomWidth="1px">
            Reservation Details
          </DrawerHeader>
          {selectedBooking ? (
            <>
              <DrawerBody>
                <Flex direction="column" gap="18px">
                  <Card p="18px">
                    <Flex align="center" justify="space-between" gap="14px" mb="14px">
                      <Box>
                        <Text color={textColorSecondary} fontSize="sm" mb="4px">
                          Reference
                        </Text>
                        <Text color={textColorPrimary} fontWeight="900" fontSize="2xl">
                          {selectedBooking.referenceCode}
                        </Text>
                      </Box>
                      <Flex align="center" justify="center" w="48px" h="48px" borderRadius="18px" bg={mutedSurface}>
                        <Icon as={MdCalendarMonth} color="brand.400" boxSize="24px" />
                      </Flex>
                    </Flex>

                    <Text color={textColorPrimary} fontWeight="800" mb="6px">
                      {selectedBooking.vehicleName}
                    </Text>
                    <Text color={textColorSecondary} fontSize="sm">
                      {formatBookingDateRange(selectedBooking.pickupDate, selectedBooking.dropoffDate)}
                    </Text>
                  </Card>

                  <Grid templateColumns="repeat(2, minmax(0, 1fr))" gap="12px">
                    {[
                      { label: "Member", value: selectedBooking.fullName },
                      { label: "Email", value: selectedBooking.email || "Not provided" },
                      { label: "Amount", value: formatUsd(selectedBooking.totalAmountUsd) },
                      { label: "Rental Days", value: String(selectedBooking.rentalDays) },
                      { label: "Pickup", value: formatCalendarCompactDate(selectedBooking.pickupDate) },
                      { label: "Drop-off", value: formatCalendarCompactDate(selectedBooking.dropoffDate) },
                    ].map((item) => (
                      <Box key={item.label} bg={mutedSurface} borderRadius="18px" px="14px" py="12px">
                        <Text color={textColorSecondary} fontSize="xs" mb="6px" textTransform="uppercase" letterSpacing="0.06em">
                          {item.label}
                        </Text>
                        <Text color={textColorPrimary} fontWeight="700" fontSize="sm">
                          {item.value}
                        </Text>
                      </Box>
                    ))}
                  </Grid>

                  <Card p="18px">
                    <Text color={textColorSecondary} fontSize="sm" mb="6px">
                      Current status
                    </Text>
                    <Box
                      display="inline-flex"
                      px="12px"
                      py="7px"
                      borderRadius="999px"
                      bg={getBookingStatusTheme(selectedBooking.status).bg}
                      border="1px solid"
                      borderColor={getBookingStatusTheme(selectedBooking.status).border}
                    >
                      <Text color={getBookingStatusTheme(selectedBooking.status).text} fontSize="sm" fontWeight="700">
                        {getBookingStatusLabel(selectedBooking.status)}
                      </Text>
                    </Box>

                    <Text color={textColorSecondary} fontSize="sm" mt="14px">
                      {formatBookingDateRange(selectedBooking.pickupDate, selectedBooking.dropoffDate)}
                    </Text>
                  </Card>

                  {isAdmin ? (
                    <Card p="18px">
                      <Flex align="center" gap="12px" mb="12px">
                        <Flex align="center" justify="center" w="42px" h="42px" borderRadius="16px" bg={mutedSurface}>
                          <Icon as={MdManageAccounts} color="brand.400" boxSize="22px" />
                        </Flex>
                        <Box>
                          <Text color={textColorPrimary} fontWeight="800">
                            Admin Distribution
                          </Text>
                          <Text color={textColorSecondary} fontSize="sm">
                            Update reservation status here or drag the reservation bar on the calendar to move the booking dates.
                          </Text>
                        </Box>
                      </Flex>

                      <DashboardSelect<BookingStatus>
                        value={draftStatus}
                        onChange={setDraftStatus}
                        options={adminStatusOptions}
                      />

                      <Button
                        mt="14px"
                        w="100%"
                        variant="brand"
                        isLoading={isSavingStatus}
                        onClick={handleStatusSave}
                        isDisabled={draftStatus === selectedBooking.status || isRescheduling}
                      >
                        Save status
                      </Button>
                      {!isMovableBookingStatus(selectedBooking.status) ? (
                        <Text color={textColorSecondary} fontSize="sm" mt="12px">
                          Drag-and-drop rescheduling is available only for pending, confirmed, and prepared reservations.
                        </Text>
                      ) : null}
                    </Card>
                  ) : null}
                </Flex>
              </DrawerBody>
              <DrawerFooter borderTopWidth="1px">
                <Flex w="100%" gap="10px" direction={{ base: "column", sm: "row" }}>
                  <Button
                    as={RouterLink}
                    to={`/dashboard/bookings/${selectedBooking.id}`}
                    variant="brand"
                    flex="1"
                    leftIcon={<Icon as={MdDirectionsCar} />}
                    onClick={() => setSelectedBookingId(null)}
                  >
                    Open full details
                  </Button>
                  <Button
                    variant="light"
                    flex={{ sm: "0 0 auto" }}
                    leftIcon={<Icon as={MdArrowBack} />}
                    onClick={() => setSelectedBookingId(null)}
                  >
                    Close
                  </Button>
                </Flex>
              </DrawerFooter>
            </>
          ) : null}
        </DrawerContent>
      </Drawer>
    </Flex>
  )
}
