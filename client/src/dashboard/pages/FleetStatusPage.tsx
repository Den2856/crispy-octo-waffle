import { Box, Button, Flex, Grid, Icon, Image, Spinner, Text, useColorModeValue, } from "@chakra-ui/react"
import { useEffect, useMemo, useState } from "react"
import { Link as RouterLink } from "react-router-dom"
import { MdCheckCircle, MdDirectionsCar, MdErrorOutline, MdSchedule, MdWarningAmber, } from "react-icons/md"
import { getFleetVehicleStatus } from "../../api/bookings"
import type { FleetVehicleScheduleItem, FleetVehicleStatusData, FleetVehicleStatusItem, FleetVehicleStatusState, } from "../../types/booking"
import Card from "../components/Card"
import { DashboardSelect } from "../components/inputs"
import { formatCalendarCompactDate } from "../utils/calendar"
import { formatBookingDateRange, getBookingStatusLabel, getBookingStatusTheme } from "../utils/bookings"
import { formatUsd } from "../utils/loyalty"

type FleetPageState = {
  status: "loading" | "success" | "error"
  data: FleetVehicleStatusData | null
  message: string
}

function getFleetStateTheme(state: FleetVehicleStatusState) {
  switch (state) {
    case "active":
      return {
        bg: "rgba(41, 204, 106, 0.14)",
        text: "#29CC6A",
        border: "rgba(41, 204, 106, 0.24)",
        label: "Active Rental",
      }
    case "reserved":
      return {
        bg: "rgba(117, 81, 255, 0.14)",
        text: "#7551FF",
        border: "rgba(117, 81, 255, 0.24)",
        label: "Reserved",
      }
    default:
      return {
        bg: "rgba(49, 112, 255, 0.12)",
        text: "#2B6CF6",
        border: "rgba(49, 112, 255, 0.22)",
        label: "Available",
      }
  }
}

function bookingOccupiesDay(booking: FleetVehicleScheduleItem, day: Date) {
  const start = new Date(booking.pickupDate)
  const end = new Date(booking.dropoffDate)
  const normalizedDay = new Date(day.getFullYear(), day.getMonth(), day.getDate())
  return normalizedDay.getTime() >= start.getTime() && normalizedDay.getTime() < end.getTime()
}

function VehicleScheduleStrip({ vehicle }: { vehicle: FleetVehicleStatusItem }) {
  const days = useMemo(
    () =>
      Array.from({ length: 14 }, (_, index) => {
        const date = new Date()
        date.setHours(0, 0, 0, 0)
        date.setDate(date.getDate() + index)
        return date
      }),
    [],
  )
  const availableBg = useColorModeValue("secondaryGray.300", "whiteAlpha.50")
  const borderColor = useColorModeValue("secondaryGray.200", "whiteAlpha.100")
  const textColorSecondary = useColorModeValue("secondaryGray.600", "secondaryGray.400")

  return (
    <Box>
      <Flex justify="space-between" mb="8px">
        <Text color={textColorSecondary} fontSize="xs" textTransform="uppercase" letterSpacing="0.06em">
          Next 14 days
        </Text>
      </Flex>
      <Grid templateColumns="repeat(14, minmax(0, 1fr))" gap="6px">
        {days.map((day) => {
          const occupyingBooking = vehicle.schedule.find((booking) => bookingOccupiesDay(booking, day))
          const statusTheme = occupyingBooking ? getBookingStatusTheme(occupyingBooking.status) : null

          return (
            <Box
              key={day.toISOString()}
              h="34px"
              borderRadius="12px"
              border="1px solid"
              borderColor={statusTheme ? statusTheme.border : borderColor}
              bg={statusTheme ? statusTheme.bg : availableBg}
              display="flex"
              alignItems="center"
              justifyContent="center"
            >
              <Text
                fontSize="xs"
                fontWeight="700"
                color={statusTheme ? statusTheme.text : textColorSecondary}
              >
                {day.getDate()}
              </Text>
            </Box>
          )
        })}
      </Grid>
    </Box>
  )
}

export default function FleetStatusPage() {
  const [state, setState] = useState<FleetPageState>({
    status: "loading",
    data: null,
    message: "",
  })
  const [fleetFilter, setFleetFilter] = useState<"all" | FleetVehicleStatusState | "conflict">("all")

  const textColorPrimary = useColorModeValue("secondaryGray.900", "white")
  const textColorSecondary = useColorModeValue("secondaryGray.600", "secondaryGray.400")
  const borderColor = useColorModeValue("secondaryGray.200", "whiteAlpha.100")
  const mutedSurface = useColorModeValue("secondaryGray.300", "whiteAlpha.50")

  useEffect(() => {
    const controller = new AbortController()

    setState({
      status: "loading",
      data: null,
      message: "",
    })

    void getFleetVehicleStatus(controller.signal)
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
          message: error instanceof Error ? error.message : "Failed to load fleet status.",
        })
      })

    return () => controller.abort()
  }, [])

  const filteredVehicles = useMemo(() => {
    const vehicles = state.data?.vehicles || []

    if (fleetFilter === "all") {
      return vehicles
    }

    if (fleetFilter === "conflict") {
      return vehicles.filter((vehicle) => vehicle.conflictCount > 0)
    }

    return vehicles.filter((vehicle) => vehicle.currentState === fleetFilter)
  }, [fleetFilter, state.data?.vehicles])

  const summary = useMemo(() => {
    const vehicles = state.data?.vehicles || []

    return {
      total: vehicles.length,
      available: vehicles.filter((vehicle) => vehicle.currentState === "available").length,
      reserved: vehicles.filter((vehicle) => vehicle.currentState === "reserved").length,
      active: vehicles.filter((vehicle) => vehicle.currentState === "active").length,
      conflicts: vehicles.reduce((count, vehicle) => count + vehicle.conflictCount, 0),
    }
  }, [state.data?.vehicles])

  const fleetFilterOptions = useMemo(
    () => [
      { value: "all" as const, label: "All Vehicles" },
      { value: "available" as const, label: "Available" },
      { value: "reserved" as const, label: "Reserved" },
      { value: "active" as const, label: "Active Rental" },
      { value: "conflict" as const, label: "Conflict Only" },
    ],
    [],
  )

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
          Fleet Status
        </Text>
        <Text color={textColorSecondary}>{state.message || "Failed to load fleet status."}</Text>
      </Card>
    )
  }

  return (
    <Flex direction="column" gap="20px">
      <Card p={{ base: "18px", md: "22px" }}>
        <Text color={textColorPrimary} fontWeight="800" fontSize="2xl" mb="8px">
          Fleet Status
        </Text>
        <Text color={textColorSecondary} maxW="860px">
          Track every vehicle assignment in one place. This view highlights which cars are available,
          currently active, reserved next, and whether any overlapping reservation conflicts exist in the fleet.
        </Text>
      </Card>

      <Grid templateColumns={{ base: "1fr", md: "repeat(4, minmax(0, 1fr))" }} gap="16px">
        {[
          { label: "Fleet", value: summary.total, icon: MdDirectionsCar },
          { label: "Available", value: summary.available, icon: MdCheckCircle },
          { label: "Reserved", value: summary.reserved, icon: MdSchedule },
          { label: "Conflicts", value: summary.conflicts, icon: MdWarningAmber },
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
                <Icon as={item.icon} boxSize="24px" color="brand.400" />
              </Flex>
            </Flex>
          </Card>
        ))}
      </Grid>

      <Card p={{ base: "18px", md: "20px" }}>
        <Flex direction={{ base: "column", md: "row" }} gap="14px" align={{ md: "center" }} justify="space-between">
          <Box>
            <Text color={textColorPrimary} fontWeight="800">
              Vehicle Availability
            </Text>
            <Text color={textColorSecondary} fontSize="sm">
              Filter the fleet by live vehicle state or isolate cars with overlap conflicts.
            </Text>
          </Box>
          <DashboardSelect<typeof fleetFilter>
            maxW={{ md: "260px" }}
            value={fleetFilter}
            onChange={setFleetFilter}
            options={fleetFilterOptions}
          />
        </Flex>
      </Card>

      <Grid templateColumns={{ base: "1fr", xl: "repeat(1, minmax(0, 1fr))" }} gap="18px">
        {filteredVehicles.map((vehicle) => {
          const stateTheme = getFleetStateTheme(vehicle.currentState)
          const primaryBooking = vehicle.currentBooking || vehicle.nextBooking

          return (
            <Card key={vehicle.vehicleSlug} p={{ base: "18px", md: "20px" }}>
              <Flex direction={{ base: "column", lg: "row" }} gap="16px">
                <Image
                  src={vehicle.image}
                  alt={vehicle.imageAlt}
                  objectFit="cover"
                  borderRadius="24px"
                  w={{ base: "100%", lg: "180px" }}
                  h={{ base: "180px", lg: "100%" }}
                />

                <Flex direction="column" flex="1" gap="14px" minW="0">
                  <Flex justify="space-between" gap="12px" align={{ base: "flex-start", md: "center" }} direction={{ base: "column", md: "row" }}>
                    <Box>
                      <Text color={textColorPrimary} fontWeight="800" fontSize="xl">
                        {vehicle.vehicleName}
                      </Text>
                      <Text color={textColorSecondary} fontSize="sm">
                        {vehicle.brand} • {vehicle.carType} • {vehicle.transmission}
                      </Text>
                    </Box>
                    <Box
                      px="12px"
                      py="7px"
                      borderRadius="999px"
                      bg={stateTheme.bg}
                      border="1px solid"
                      borderColor={stateTheme.border}
                    >
                      <Text color={stateTheme.text} fontSize="sm" fontWeight="700">
                        {stateTheme.label}
                      </Text>
                    </Box>
                  </Flex>

                  {vehicle.conflictCount > 0 ? (
                    <Flex
                      align="center"
                      gap="10px"
                      p="12px"
                      borderRadius="18px"
                      bg="rgba(225, 29, 72, 0.12)"
                      border="1px solid"
                      borderColor="rgba(225, 29, 72, 0.24)"
                    >
                      <Icon as={MdErrorOutline} color="red.400" boxSize="20px" />
                      <Text color="red.400" fontSize="sm" fontWeight="700">
                        {vehicle.conflictCount} overlapping reservation slot{vehicle.conflictCount > 1 ? "s" : ""} detected for this vehicle.
                      </Text>
                    </Flex>
                  ) : null}

                  <Grid templateColumns={{ base: "repeat(2, minmax(0, 1fr))", md: "repeat(4, minmax(0, 1fr))" }} gap="10px">
                    {[
                      { label: "Utilization", value: `${vehicle.utilizationRate}%` },
                      { label: "Rate", value: formatUsd(vehicle.dailyPriceUsd) },
                      { label: "Next Available", value: vehicle.nextAvailableAt ? formatCalendarCompactDate(vehicle.nextAvailableAt) : "Available now",},
                      { label: "Scheduled", value: String(vehicle.schedule.length) },
                    ].map((item) => (
                      <Box key={item.label} bg={mutedSurface} borderRadius="18px" px="12px" py="12px">
                        <Text color={textColorSecondary} fontSize="xs" mb="6px" textTransform="uppercase" letterSpacing="0.06em">
                          {item.label}
                        </Text>
                        <Text color={textColorPrimary} fontWeight="800" fontSize="sm">
                          {item.value}
                        </Text>
                      </Box>
                    ))}
                  </Grid>

                  <VehicleScheduleStrip vehicle={vehicle} />

                  {primaryBooking ? (
                    <Box border="1px solid" borderColor={borderColor} borderRadius="22px" p="14px">
                      <Flex justify="space-between" gap="12px" align={{ base: "flex-start", md: "center" }} direction={{ base: "column", md: "row" }}>
                        <Box>
                          <Text color={textColorPrimary} fontWeight="800">
                            {vehicle.currentBooking ? "Current assignment" : "Next assignment"}
                          </Text>
                          <Text color={textColorSecondary} fontSize="sm" mt="4px">
                            {primaryBooking.fullName} • {formatBookingDateRange(primaryBooking.pickupDate, primaryBooking.dropoffDate)}
                          </Text>
                        </Box>
                        <Box
                          px="12px"
                          py="7px"
                          borderRadius="999px"
                          bg={getBookingStatusTheme(primaryBooking.status).bg}
                          border="1px solid"
                          borderColor={getBookingStatusTheme(primaryBooking.status).border}
                        >
                          <Text color={getBookingStatusTheme(primaryBooking.status).text} fontSize="sm" fontWeight="700">
                            {getBookingStatusLabel(primaryBooking.status)}
                          </Text>
                        </Box>
                      </Flex>
                    </Box>
                  ) : (
                    <Box border="1px dashed" borderColor={borderColor} borderRadius="22px" p="14px">
                      <Text color={textColorPrimary} fontWeight="700" mb="4px">
                        No scheduled reservations
                      </Text>
                      <Text color={textColorSecondary} fontSize="sm">
                        This vehicle has no upcoming assignments in the tracked window.
                      </Text>
                    </Box>
                  )}

                  <Flex direction="column" gap="10px">
                    {vehicle.schedule.slice(0, 3).map((booking) => (
                      <Flex
                        key={booking.id}
                        align={{ base: "flex-start", md: "center" }}
                        justify="space-between"
                        gap="12px"
                        direction={{ base: "column", md: "row" }}
                        border="1px solid"
                        borderColor={borderColor}
                        borderRadius="18px"
                        p="12px"
                      >
                        <Box>
                          <Text color={textColorPrimary} fontWeight="700">
                            {booking.referenceCode}
                          </Text>
                          <Text color={textColorSecondary} fontSize="sm" mt="4px">
                            {booking.fullName} • {formatBookingDateRange(booking.pickupDate, booking.dropoffDate)}
                          </Text>
                        </Box>
                        <Button
                          as={RouterLink}
                          to={`/dashboard/bookings/${booking.id}`}
                          variant="light"
                          flexShrink={0}
                        >
                          Open booking
                        </Button>
                      </Flex>
                    ))}
                  </Flex>
                </Flex>
              </Flex>
            </Card>
          )
        })}
      </Grid>
    </Flex>
  )
}
