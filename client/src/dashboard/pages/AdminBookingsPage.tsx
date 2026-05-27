import { Box, Button, Flex, Spinner, Text, useColorModeValue, } from "@chakra-ui/react"
import { useEffect, useState } from "react"
import { Link as RouterLink } from "react-router-dom"
import { getAdminBookings } from "../../api/bookings"
import type { AdminBookingListItem } from "../../types/booking"
import Card from "../components/Card"
import { formatBookingDateRange, getBookingStatusLabel, getBookingStatusTheme } from "../utils/bookings"

type AdminBookingsState = {
  status: "loading" | "success" | "error"
  data: AdminBookingListItem[]
  message: string
}

export default function AdminBookingsPage() {
  const [state, setState] = useState<AdminBookingsState>({
    status: "loading",
    data: [],
    message: "",
  })

  const textColorPrimary = useColorModeValue("secondaryGray.900", "white")
  const textColorSecondary = useColorModeValue("secondaryGray.600", "secondaryGray.400")
  const borderColor = useColorModeValue("secondaryGray.200", "whiteAlpha.100")
  const rowBg = useColorModeValue("white", "navy.700")

  useEffect(() => {
    const controller = new AbortController()

    setState({
      status: "loading",
      data: [],
      message: "",
    })

    void getAdminBookings(controller.signal)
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
          message: error instanceof Error ? error.message : "Failed to load bookings list.",
        })
      })

    return () => controller.abort()
  }, [])

  return (
    <Flex direction="column" gap="20px">
      <Card p={{ base: "18px", md: "22px" }}>
        <Text color={textColorPrimary} fontWeight="800" fontSize="2xl" mb="8px">
          Booking Management
        </Text>
        <Text color={textColorSecondary} maxW="760px">
          Open a booking to view the user-facing detail screen and update its status as an administrator.
        </Text>
      </Card>

      {state.status === "loading" ? (
        <Flex minH="45vh" align="center" justify="center">
          <Spinner color="brand.400" thickness="4px" speed="0.65s" size="xl" />
        </Flex>
      ) : state.status === "error" ? (
        <Card p="22px">
          <Text color={textColorSecondary}>{state.message}</Text>
        </Card>
      ) : (
        <Flex direction="column" gap="14px">
          {state.data.map((booking) => {
            const statusTheme = getBookingStatusTheme(booking.status)

            return (
              <Card key={booking.id} p={{ base: "18px", md: "20px" }} bg={rowBg} border="1px solid" borderColor={borderColor}>
                <Flex direction={{ base: "column", lg: "row" }} gap="16px" align={{ base: "flex-start", lg: "center" }}>
                  <Box flex="1" minW="0">
                    <Text color={textColorPrimary} fontWeight="800" fontSize="lg" mb="4px">
                      {booking.referenceCode}
                    </Text>
                    <Text color={textColorPrimary} fontWeight="700" mb="4px">
                      {booking.vehicleName}
                    </Text>
                    <Text color={textColorSecondary} fontSize="sm">
                      {booking.fullName} {booking.email ? `• ${booking.email}` : ""}
                    </Text>
                    <Text color={textColorSecondary} fontSize="sm" mt="2px">
                      {formatBookingDateRange(booking.pickupDate, booking.dropoffDate)}
                    </Text>
                  </Box>

                  <Box>
                    <Box
                      px="12px"
                      py="7px"
                      borderRadius="999px"
                      bg={statusTheme.bg}
                      border="1px solid"
                      borderColor={statusTheme.border}
                    >
                      <Text color={statusTheme.text} fontSize="sm" fontWeight="700">
                        {getBookingStatusLabel(booking.status)}
                      </Text>
                    </Box>

                  </Box>

                  <Button as={RouterLink} to={`/dashboard/bookings/${booking.id}`} variant="brand" minW={{ lg: "190px" }}>
                    Open details
                  </Button>
                </Flex>
              </Card>
            )
          })}
        </Flex>
      )}
    </Flex>
  )
}
