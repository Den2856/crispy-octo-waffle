import { Flex, Grid, Spinner, Text, useColorModeValue } from "@chakra-ui/react"
import { useNavigate } from "react-router-dom"
import Card from "../components/Card"
import { useAdminUsersDashboard } from "../hooks/useAdminUsersDashboard"
import AdminUsersTable from "./admin/AdminUsersTable"
import { formatShortCurrency, formatShortNumber } from "../utils/admin"

export default function AdminUsersOverviewPage() {
  const navigate = useNavigate()
  const { status, data, message } = useAdminUsersDashboard()
  const textColorPrimary = useColorModeValue("secondaryGray.900", "white")
  const textColorSecondary = useColorModeValue("secondaryGray.600", "secondaryGray.400")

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
          Users Overview
        </Text>
        <Text color={textColorSecondary}>{message || "Failed to load users overview."}</Text>
      </Card>
    )
  }

  const summaryCards = [
    {
      label: "Total Members",
      value: formatShortNumber(data.summary.totalUsers),
    },
    {
      label: "Booked Users",
      value: formatShortNumber(data.summary.bookedUsers),
    },
    {
      label: "Active Members",
      value: formatShortNumber(data.summary.activeUsers),
    },
    {
      label: "Revenue",
      value: formatShortCurrency(data.summary.totalRevenueUsd),
    },
  ]

  return (
    <Flex direction="column" gap="20px">
      <Card p={{ base: "18px", md: "22px" }}>
        <Text color={textColorPrimary} fontWeight="800" fontSize="2xl" mb="8px">
          Users Overview
        </Text>
        <Text color={textColorSecondary} maxW="760px">
          Review registered Luxerra members, their onboarding date, account type, and order activity from a single admin workspace.
        </Text>
      </Card>

      <Grid templateColumns={{ base: "1fr", md: "repeat(2, 1fr)", xl: "repeat(4, 1fr)" }} gap="16px">
        {summaryCards.map((item) => (
          <Card key={item.label} p="18px">
            <Text color={textColorSecondary} fontSize="sm" mb="8px">
              {item.label}
            </Text>
            <Text color={textColorPrimary} fontWeight="800" fontSize="3xl" lineHeight="1">
              {item.value}
            </Text>
          </Card>
        ))}
      </Grid>

      <AdminUsersTable
        users={data.users}
        title="Members Directory"
        variant="overview"
        onActionClick={(user) => {
          navigate(`/dashboard/admin/users/reports?user=${user.id}`)
        }}
        actionLabel="View report"
      />
    </Flex>
  )
}
