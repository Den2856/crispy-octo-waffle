import { Avatar, Box, Button, Flex, Grid, Text, useColorModeValue, } from "@chakra-ui/react"
import { useEffect, useMemo, useState } from "react"
import type { AdminUserOverviewItem } from "../../../types/admin"
import Card from "../../components/Card"
import { formatAdminDate } from "../../utils/admin"

type AdminUsersTableProps = {
  users: AdminUserOverviewItem[]
  title?: string
  description?: string
  pageSize?: number
  selectedUserId?: string | null
  variant?: "overview" | "reports"
  onActionClick?: (user: AdminUserOverviewItem) => void
  actionLabel?: string
}

function getPageCount(totalItems: number, pageSize: number) {
  return Math.max(1, Math.ceil(totalItems / pageSize))
}

export default function AdminUsersTable({ users, title, description, pageSize = 6, selectedUserId = null, variant = "overview", onActionClick, actionLabel = "Open report", }: AdminUsersTableProps) {

  const [page, setPage] = useState(1)
  const textColorPrimary = useColorModeValue("secondaryGray.900", "white")
  const textColorSecondary = useColorModeValue("secondaryGray.600", "secondaryGray.400")
  const borderColor = useColorModeValue("secondaryGray.200", "whiteAlpha.100")
  const highlightBg = useColorModeValue("rgba(117, 81, 255, 0.06)", "rgba(117, 81, 255, 0.14)")
  const hoverBg = useColorModeValue("secondaryGray.300", "whiteAlpha.50")

  const pageCount = getPageCount(users.length, pageSize)

  useEffect(() => {
    if (!selectedUserId) {
      return
    }

    const index = users.findIndex((user) => user.id === selectedUserId)

    if (index < 0) {
      return
    }

    setPage(Math.floor(index / pageSize) + 1)
  }, [pageSize, selectedUserId, users])

  useEffect(() => {
    if (page > pageCount) {
      setPage(pageCount)
    }
  }, [page, pageCount])

  const visibleUsers = useMemo(() => {
    const start = (page - 1) * pageSize
    return users.slice(start, start + pageSize)
  }, [page, pageSize, users])

  const startEntry = users.length === 0 ? 0 : (page - 1) * pageSize + 1
  const endEntry = Math.min(page * pageSize, users.length)
  const tableMinWidth = variant === "overview" ? "1020px" : "860px"
  const templateColumns =
    variant === "overview"
      ? "2.2fr 1.9fr 1.5fr 1.3fr 1.1fr 1fr"
      : "2.2fr 1.9fr 1.5fr 1.3fr"

  return (
    <Card p={{ base: "18px", md: "22px" }}>
      {title ? (
        <Text color={textColorPrimary} fontWeight="800" fontSize="2xl" mb="6px">
          {title}
        </Text>
      ) : null}
      {description ? (
        <Text color={textColorSecondary} mb="18px">
          {description}
        </Text>
      ) : null}

      <Box overflowX="auto">
        <Box minW={tableMinWidth}>
          <Grid
            templateColumns={templateColumns}
            gap="18px"
            pb="12px"
            borderBottom="1px solid"
            borderColor={borderColor}
          >
            <Text color={textColorSecondary} fontSize="xs" fontWeight="700" textTransform="uppercase" letterSpacing="0.08em">
              User Name
            </Text>
            <Text color={textColorSecondary} fontSize="xs" fontWeight="700" textTransform="uppercase" letterSpacing="0.08em">
              Email
            </Text>
            <Text color={textColorSecondary} fontSize="xs" fontWeight="700" textTransform="uppercase" letterSpacing="0.08em">
              Username
            </Text>
            <Text color={textColorSecondary} fontSize="xs" fontWeight="700" textTransform="uppercase" letterSpacing="0.08em">
              Join Date
            </Text>
            {variant === "overview" ? (
              <>
                <Text color={textColorSecondary} fontSize="xs" fontWeight="700" textTransform="uppercase" letterSpacing="0.08em">
                  User Type
                </Text>
                <Text color={textColorSecondary} fontSize="xs" fontWeight="700" textTransform="uppercase" letterSpacing="0.08em">
                  Actions
                </Text>
              </>
            ) : null}
          </Grid>

          {visibleUsers.map((user) => {
            const isSelected = selectedUserId === user.id

            return (
              <Grid
                key={user.id}
                templateColumns={templateColumns}
                gap="18px"
                alignItems="center"
                py="18px"
                px="8px"
                borderBottom="1px solid"
                borderColor={borderColor}
                bg={isSelected ? highlightBg : "transparent"}
                borderRadius="18px"
                transition="background-color 0.2s ease"
                _hover={{
                  bg: isSelected ? highlightBg : hoverBg,
                }}
              >
                <Flex align="center" gap="12px" minW="0">
                  <Avatar
                    src={user.avatarUrl || undefined}
                    name={user.fullName}
                    size="md"
                    color="white"
                    bg="brand.500"
                    flexShrink={0}
                  />
                  <Box minW="0">
                    <Text color={textColorPrimary} fontWeight="700" noOfLines={1}>
                      {user.fullName}
                    </Text>
                    <Text color={textColorSecondary} fontSize="sm" noOfLines={1}>
                      {user.phone || "No phone"}
                    </Text>
                  </Box>
                </Flex>

                <Text color={textColorPrimary} fontWeight="500" noOfLines={1}>
                  {user.email}
                </Text>

                <Text color={textColorPrimary} fontWeight="500" noOfLines={1}>
                  {user.username}
                </Text>

                <Text color={textColorPrimary} fontWeight="500">
                  {formatAdminDate(user.joinedAt)}
                </Text>

                {variant === "overview" ? (
                  <>
                    <Text color={textColorPrimary} fontWeight="500">
                      {user.role === "admin" ? "Administrator" : "Member"}
                    </Text>
                    <Flex justify="flex-start">
                      <Button
                        variant="unstyled"
                        color="brand.400"
                        fontWeight="600"
                        onClick={() => onActionClick?.(user)}
                      >
                        {actionLabel}
                      </Button>
                    </Flex>
                  </>
                ) : null}
              </Grid>
            )
          })}
        </Box>
      </Box>

      <Flex
        pt="18px"
        align={{ base: "flex-start", md: "center" }}
        justify="space-between"
        gap="14px"
        direction={{ base: "column", md: "row" }}
      >
        <Text color={textColorSecondary} fontSize="sm">
          Showing {startEntry} to {endEntry} of {users.length} entries
        </Text>

        <Flex align="center" gap="8px">
          {Array.from({ length: pageCount }, (_, index) => index + 1).map((pageNumber) => (
            <Button
              key={pageNumber}
              variant={pageNumber === page ? "brand" : "light"}
              minW="38px"
              h="38px"
              px="0px"
              borderRadius="999px"
              onClick={() => setPage(pageNumber)}
              fontSize="sm"
              fontWeight="700"
              _hover={
                pageNumber === page
                  ? { bg: "brand.600" }
                  : { bg: hoverBg }
              }
            >
              {pageNumber}
            </Button>
          ))}
        </Flex>
      </Flex>
    </Card>
  )
}
