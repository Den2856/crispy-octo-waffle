import { Box, Flex, LinkBox, LinkOverlay, SimpleGrid, Spinner, Text, useColorModeValue } from "@chakra-ui/react"
import { Link as RouterLink } from "react-router-dom"
import type { UserBookingDashboard } from "../../../types/booking"
import { formatBookingDateRange, getBookingStatusLabel } from "../../utils/bookings"
import { formatUsd, getLoyaltyLabel } from "../../utils/loyalty"
import Card from "../Card"

type ProjectsProps = {
  dashboard: UserBookingDashboard | null
  status: "loading" | "success" | "error"
  errorMessage?: string
} & Record<string, unknown>

export default function Projects(props: ProjectsProps) {
  const { dashboard, status, errorMessage, ...rest } = props
  const textColorPrimary = useColorModeValue("secondaryGray.900", "white")
  const textColorSecondary = "gray.400"
  const statCardBg = useColorModeValue("secondaryGray.300", "navy.700")
  const rowBg = useColorModeValue("white", "navy.700")
  const borderColor = useColorModeValue("secondaryGray.200", "whiteAlpha.100")
  const recentBookings = dashboard?.bookings ?? []

  const metrics = [
    {
      label: "Orders",
      value: dashboard?.orderCount ?? 0,
    },
    {
      label: "Spent",
      value: formatUsd(dashboard?.totalSpentUsd ?? 0),
    },
    {
      label: "Card Level",
      value: getLoyaltyLabel(dashboard?.loyaltyTier ?? "none"),
    },
  ]

  return (
    <Card p={{ base: "18px", md: "20px" }} mb={{ base: "0px", "2xl": "16px" }} {...rest}>
      <Text color={textColorPrimary} fontWeight="bold" fontSize="2xl" mb="6px">
        Orders & Loyalty
      </Text>
      <Text color={textColorSecondary} fontSize="md" me="12px" mb="24px">
        This block shows the user's real orders, total spend inside Luxerra, and the current loyalty card tier.
      </Text>

      <SimpleGrid columns={{ base: 1, md: 3 }} gap="12px" mb="20px">
        {metrics.map((metric) => (
          <Box
            key={metric.label}
            bg={statCardBg}
            borderRadius="20px"
            border="1px solid"
            borderColor={borderColor}
            p="16px"
          >
            <Text color={textColorSecondary} fontSize="sm" mb="8px">
              {metric.label}
            </Text>
            <Text color={textColorPrimary} fontWeight="800" fontSize="2xl" lineHeight="1.15">
              {metric.value}
            </Text>
          </Box>
        ))}
      </SimpleGrid>

      <Text color={textColorPrimary} fontWeight="700" fontSize="lg" mb="12px">
        Recent Orders
      </Text>

      {status === "loading" ? (
        <Flex minH="140px" align="center" justify="center">
          <Spinner color="brand.400" thickness="4px" speed="0.65s" />
        </Flex>
      ) : status === "error" ? (
        <Box borderRadius="20px" border="1px solid" borderColor={borderColor} bg={rowBg} p="18px">
          <Text color={textColorSecondary}>
            {errorMessage || "Failed to load user orders."}
          </Text>
        </Box>
      ) : recentBookings.length > 0 ? (
        <Flex direction="column" gap="12px">
          {recentBookings.map((booking) => (
            <LinkBox
              key={booking.id}
              bg={rowBg}
              borderRadius="20px"
              border="1px solid"
              borderColor={borderColor}
              transition="transform 0.2s ease, border-color 0.2s ease"
              _hover={{
                transform: "translateY(-2px)",
                borderColor: "brand.400",
              }}
            >
              <Flex
                align={{ base: "flex-start", md: "center" }}
                direction={{ base: "column", md: "row" }}
                gap="12px"
                p="16px"
              >
                <Box flex="1">
                  <LinkOverlay as={RouterLink} to={`/dashboard/bookings/${booking.id}`}>
                    <Text color={textColorPrimary} fontWeight="700" fontSize="md" mb="4px">
                      {booking.vehicleName}
                    </Text>
                  </LinkOverlay>
                  <Text color={textColorSecondary} fontSize="sm">
                    {formatBookingDateRange(booking.pickupDate, booking.dropoffDate)}
                  </Text>
                  <Text color={textColorSecondary} fontSize="sm" mt="2px">
                    {`${booking.rentalDays} rental day${booking.rentalDays > 1 ? "s" : ""}`}
                  </Text>
                  <Text color="brand.400" fontSize="sm" fontWeight="600" mt="8px">
                    Open booking details
                  </Text>
                </Box>
                <Box>
                  <Text color={textColorPrimary} fontWeight="800" fontSize="lg" textAlign={{ base: "left", md: "right" }}>
                    {formatUsd(booking.totalAmountUsd)}
                  </Text>
                  <Text color="brand.400" fontSize="sm" textAlign={{ base: "left", md: "right" }}>
                    {getBookingStatusLabel(booking.status)}
                  </Text>
                </Box>
              </Flex>
            </LinkBox>
          ))}
        </Flex>
      ) : (
        <Box borderRadius="20px" border="1px solid" borderColor={borderColor} bg={rowBg} p="18px">
          <Text color={textColorSecondary}>
            After the first order, your history, total spend, and loyalty card tier will appear here.
          </Text>
        </Box>
      )}
    </Card>
  )
}
