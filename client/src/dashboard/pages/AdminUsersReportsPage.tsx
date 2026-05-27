import { Box, Button, CircularProgress, CircularProgressLabel, Flex, Grid, Icon, Spinner, Text, useColorModeValue, } from "@chakra-ui/react"
import { useMemo } from "react"
import { useSearchParams } from "react-router-dom"
import { MdAttachMoney, MdOutlineTouchApp, MdPeopleAlt, MdPersonAddAlt1, } from "react-icons/md"
import type { IconType } from "react-icons"
import Card from "../components/Card"
import { useAdminUsersDashboard } from "../hooks/useAdminUsersDashboard"
import { formatAdminDate, formatShortCurrency, formatShortNumber } from "../utils/admin"
import { formatUsd } from "../utils/loyalty"
import AdminUsersTable from "./admin/AdminUsersTable"

type ReportMetric = {
  label: string
  value: string
  helper?: string
  icon: IconType
}

function ReportMetricCard({ label, value, helper, icon }: ReportMetric) {
  const textColorPrimary = useColorModeValue("secondaryGray.900", "white")
  const textColorSecondary = useColorModeValue("secondaryGray.600", "secondaryGray.400")
  const iconBg = useColorModeValue("secondaryGray.300", "whiteAlpha.50")

  return (
    <Card p="18px">
      <Flex align="center" justify="space-between" gap="14px">
        <Box>
          <Text color={textColorSecondary} fontSize="sm" mb="4px">
            {label}
          </Text>
          <Text color={textColorPrimary} fontWeight="800" fontSize="3xl" lineHeight="1.05">
            {value}
          </Text>
          {helper ? (
            <Text color={textColorSecondary} fontSize="sm" mt="6px">
              {helper}
            </Text>
          ) : null}
        </Box>

        <Flex
          align="center"
          justify="center"
          w="54px"
          h="54px"
          borderRadius="20px"
          bg={iconBg}
          flexShrink={0}
        >
          <Icon as={icon} color="brand.400" boxSize="24px" />
        </Flex>
      </Flex>
    </Card>
  )
}

export default function AdminUsersReportsPage() {
  
  const [searchParams, setSearchParams] = useSearchParams()
  const selectedUserId = searchParams.get("user")
  const { status, data, message } = useAdminUsersDashboard()
  const textColorPrimary = useColorModeValue("secondaryGray.900", "white")
  const textColorSecondary = useColorModeValue("secondaryGray.600", "secondaryGray.400")
  const chartGrid = useColorModeValue("secondaryGray.200", "whiteAlpha.100")
  const secondaryBar = useColorModeValue("#90CDF4", "#63B3ED")
  const helperSurface = useColorModeValue("secondaryGray.300", "navy.700")

  const selectedUser = useMemo(
    () => data?.users.find((user) => user.id === selectedUserId) || null,
    [data?.users, selectedUserId],
  )

  if (status === "loading") {
    return (
      <Flex minH="45vh" align="center" justify="center">
        <Spinner color="brand.400" thickness="4px" speed="0.65s" size="xl" />
      </Flex>
    )
  }

  if (!data || status === "error") {
    return (
      <Card p="22px">
        <Text color={textColorPrimary} fontWeight="800" fontSize="2xl" mb="8px">
          Users Reports
        </Text>
        <Text color={textColorSecondary}>{message || "Failed to load users reports."}</Text>
      </Card>
    )
  }

  const reportMetrics: ReportMetric[] = [
    {
      label: "Users Active",
      value: formatShortNumber(data.summary.activeUsers),
      icon: MdPeopleAlt,
    },
    {
      label: "Booking Events",
      value: formatShortNumber(data.summary.bookingEvents),
      helper: "Last 6 days",
      icon: MdOutlineTouchApp,
    },
    {
      label: "New Members",
      value: formatShortNumber(data.summary.newMembersThisMonth),
      icon: MdPersonAddAlt1,
    },
    {
      label: "Revenue",
      value: formatShortCurrency(data.summary.totalRevenueUsd),
      icon: MdAttachMoney,
    },
  ]

  const maxActivityValue = Math.max(
    1,
    ...data.weeklyActivity.map((item) => Math.max(item.users, item.bookings)),
  )

  return (
    <Flex direction="column" gap="20px">
      <Card p={{ base: "18px", md: "22px" }}>
        <Text color={textColorPrimary} fontWeight="800" fontSize="2xl" mb="8px">
          Users Reports
        </Text>
        <Text color={textColorSecondary} maxW="760px">
          Monitor user acquisition, booking-driven conversion, and member activity with a Horizon-inspired reporting layout for the Luxerra admin team.
        </Text>
      </Card>

      <Grid templateColumns={{ base: "1fr", md: "repeat(2, 1fr)", xl: "repeat(4, 1fr)" }} gap="16px">
        {reportMetrics.map((metric) => (
          <ReportMetricCard key={metric.label} {...metric} />
        ))}
      </Grid>

      <Grid templateColumns={{ base: "1fr", xl: "280px minmax(0, 1fr)" }} gap="18px" alignItems="start">
        <Flex direction="column" gap="18px">
          <Card p="22px">
            <Text color={textColorPrimary} fontWeight="800" fontSize="xl" mb="8px" textAlign="center">
              User Conversion
            </Text>
            <Text color={textColorSecondary} fontSize="sm" textAlign="center" maxW="210px" mx="auto" mb="18px">
              View how many registered Luxerra members already converted into real booking customers.
            </Text>

            <Flex justify="center" mb="20px">
              <CircularProgress
                value={data.summary.conversionRate}
                size="160px"
                thickness="10px"
                color="brand.400"
                trackColor={helperSurface}
              >
                <CircularProgressLabel>
                  <Text color={textColorSecondary} fontSize="xs" mb="2px">
                    Conversion
                  </Text>
                  <Text color={textColorPrimary} fontWeight="800" fontSize="2xl">
                    {data.summary.conversionRate}%
                  </Text>
                </CircularProgressLabel>
              </CircularProgress>
            </Flex>

            <Grid templateColumns="repeat(2, 1fr)" gap="0px" borderRadius="20px" overflow="hidden" bg={helperSurface}>
              <Box p="16px" borderRight="1px solid" borderColor={chartGrid}>
                <Text color={textColorSecondary} fontSize="xs" mb="6px">
                  Est. Users
                </Text>
                <Text color={textColorPrimary} fontWeight="800" fontSize="xl">
                  {formatShortNumber(data.summary.totalUsers)}
                </Text>
              </Box>
              <Box p="16px">
                <Text color={textColorSecondary} fontSize="xs" mb="6px">
                  Est. Purchases
                </Text>
                <Text color={textColorPrimary} fontWeight="800" fontSize="xl">
                  {formatShortCurrency(data.summary.estimatedPurchasesUsd)}
                </Text>
              </Box>
            </Grid>
          </Card>

          <Card p="22px">
            <Flex align="center" justify="space-between" mb="18px">
              <Text color={textColorPrimary} fontWeight="800" fontSize="xl">
                User Activity
              </Text>
              <Text color={textColorSecondary} fontSize="sm">
                Weekly
              </Text>
            </Flex>

            <Flex align="end" justify="space-between" minH="210px" gap="10px">
              {data.weeklyActivity.map((item) => (
                <Flex key={item.key} direction="column" align="center" flex="1" minW="0">
                  <Flex
                    align="end"
                    justify="center"
                    gap="4px"
                    h="170px"
                    w="100%"
                    borderBottom="1px solid"
                    borderColor={chartGrid}
                    pb="8px"
                  >
                    <Box
                      w={{ base: "10px", md: "12px" }}
                      h={`${(item.users / maxActivityValue) * 100}%`}
                      maxH="150px"
                      borderRadius="999px"
                      bg="brand.500"
                    />
                    <Box
                      w={{ base: "10px", md: "12px" }}
                      h={`${(item.bookings / maxActivityValue) * 100}%`}
                      maxH="150px"
                      borderRadius="999px"
                      bg={secondaryBar}
                    />
                  </Flex>
                  <Text color={textColorSecondary} fontSize="sm" mt="10px">
                    {item.label}
                  </Text>
                </Flex>
              ))}
            </Flex>
          </Card>
        </Flex>

        <Flex direction="column" gap="18px">
          {selectedUser ? (
            <Card p="18px">
              <Flex align={{ base: "flex-start", md: "center" }} justify="space-between" gap="14px" direction={{ base: "column", md: "row" }}>
                <Box>
                  <Text color={textColorSecondary} fontSize="sm" mb="4px">
                    Report focus
                  </Text>
                  <Text color={textColorPrimary} fontWeight="800" fontSize="xl" mb="6px">
                    {selectedUser.fullName}
                  </Text>
                  <Text color={textColorSecondary} fontSize="sm">
                    Joined {formatAdminDate(selectedUser.joinedAt)} • Last login {selectedUser.lastLoginAt ? formatAdminDate(selectedUser.lastLoginAt) : "Not available"}
                  </Text>
                  <Text color={textColorSecondary} fontSize="sm" mt="2px">
                    Orders {selectedUser.orderCount} • Spent {formatUsd(selectedUser.totalSpentUsd)}
                  </Text>
                </Box>

                <Button
                  variant="light"
                  onClick={() => {
                    const nextSearchParams = new URLSearchParams(searchParams)
                    nextSearchParams.delete("user")
                    setSearchParams(nextSearchParams)
                  }}
                >
                  Clear focus
                </Button>
              </Flex>
            </Card>
          ) : null}

          <AdminUsersTable
            users={data.users}
            variant="reports"
            selectedUserId={selectedUserId}
            title="Members Table"
            description="A live admin table with the same Horizon-style reporting layout, powered by Luxerra users and their booking activity."
          />
        </Flex>
      </Grid>
    </Flex>
  )
}
