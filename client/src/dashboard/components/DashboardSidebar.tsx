import { Avatar, Box, Button, Drawer, DrawerBody, DrawerContent, DrawerOverlay, Flex, Icon, IconButton, Link, Spacer, Text, Tooltip,  useColorModeValue, VStack, } from "@chakra-ui/react"
import { NavLink, Link as RouterLink, useNavigate } from "react-router-dom"
import { MdArrowOutward, MdBarChart, MdBuild, MdCalendarMonth, MdCreditCard, MdDirectionsCar, MdDiscount, MdEventBusy, MdGroup, MdLogout, MdOutlineSpaceDashboard, MdPayments, MdPerson, MdReportProblem, MdSettings, MdTrendingUp, } from "react-icons/md"
import type { IconType } from "react-icons"
import { useAuth } from "../../context/Auth"
import { useDashboardConfigurator } from "../configurator/DashboardConfiguratorContext"

type DashboardSidebarProps = {
  isOpen: boolean
  onClose: () => void
}

type SidebarNavItem = {
  label: string
  to: string
  icon: IconType
}

function SidebarLink({
  item,
  isCompact,
  onNavigate,
}: {
  item: SidebarNavItem
  isCompact: boolean
  onNavigate?: () => void
}) {
  const activeBg = useColorModeValue("white", "whiteAlpha.100")
  const activeColor = useColorModeValue("brand.500", "white")
  const textColor = useColorModeValue("secondaryGray.700", "secondaryGray.500")

  return (
    <Tooltip label={isCompact ? item.label : ""} placement="right" isDisabled={!isCompact}>
      <NavLink to={item.to} onClick={onNavigate}>
        {({ isActive }) => (
          <Flex
            align="center"
            justify={isCompact ? "center" : "flex-start"}
            gap={isCompact ? "0px" : "14px"}
            px={isCompact ? "0px" : "18px"}
            py="14px"
            h="52px"
            borderRadius="18px"
            bg={isActive ? activeBg : "transparent"}
            color={isActive ? activeColor : textColor}
            transition="all 0.2s ease"
            _hover={{
              bg: activeBg,
              color: activeColor,
            }}
          >
            <Icon as={item.icon} boxSize="20px" />
            {!isCompact ? (
              <Text fontSize="sm" fontWeight={isActive ? "700" : "500"}>
                {item.label}
              </Text>
            ) : null}
          </Flex>
        )}
      </NavLink>
    </Tooltip>
  )
}

function SidebarContent({ onNavigate, isCompact }: { onNavigate?: () => void; isCompact: boolean }) {
  
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const { surface } = useDashboardConfigurator()
  const bg = useColorModeValue(
    surface === "transparent" ? "rgba(255, 255, 255, 0.74)" : "white",
    surface === "transparent" ? "rgba(17, 28, 68, 0.74)" : "navy.800",
  )
  const shadow = useColorModeValue(
    surface === "transparent" ? "0px 18px 40px rgba(112, 144, 176, 0.05)" : "14px 17px 40px 4px rgba(112, 144, 176, 0.08)",
    "unset",
  )
  const borderColor = useColorModeValue("secondaryGray.200", "whiteAlpha.100")
  const subtleText = useColorModeValue("secondaryGray.600", "secondaryGray.500")
  const titleColor = useColorModeValue("secondaryGray.900", "white")
  const userCardBg = useColorModeValue("secondaryGray.300", "whiteAlpha.50")
  const backButtonBg = useColorModeValue("secondaryGray.300", "whiteAlpha.100")
  const backButtonColor = useColorModeValue("secondaryGray.900", "white")
  const backButtonHoverBg = useColorModeValue("secondaryGray.400", "whiteAlpha.200")
  const logoutButtonBg = useColorModeValue("secondaryGray.300", "rgba(238, 93, 80, 0.12)")
  const logoutButtonColor = useColorModeValue("red.600", "red.200")
  const logoutButtonHoverBg = useColorModeValue("secondaryGray.400", "rgba(238, 93, 80, 0.2)")
  const logoutButtonHoverColor = useColorModeValue("red.700", "red.100")
  const navItems: SidebarNavItem[] = [
    {
      label: "Loyalty & Billing",
      to: "/dashboard/billing",
      icon: MdArrowOutward,
    },
    {
      label: "Cards",
      to: "/dashboard/cards",
      icon: MdCreditCard,
    },
    {
      label: "Profile",
      to: "/dashboard/profile",
      icon: MdPerson,
    },
    {
      label: "Calendar",
      to: "/dashboard/calendar",
      icon: MdCalendarMonth,
    },
    ...(user?.role === "admin"
      ? [
          {
            label: "Bookings",
            to: "/dashboard/admin/bookings",
            icon: MdDirectionsCar,
          },
          {
            label: "Promo Codes",
            to: "/dashboard/admin/promocodes",
            icon: MdDiscount,
          },
          {
            label: "Fleet Status",
            to: "/dashboard/admin/fleet",
            icon: MdDirectionsCar,
          },
          {
            label: "Payments",
            to: "/dashboard/admin/payments",
            icon: MdPayments,
          },
          {
            label: "Availability",
            to: "/dashboard/admin/availability-blocks",
            icon: MdEventBusy,
          },
          {
            label: "Maintenance",
            to: "/dashboard/admin/maintenance-records",
            icon: MdBuild,
          },
          {
            label: "Damage Reports",
            to: "/dashboard/admin/damage-reports",
            icon: MdReportProblem,
          },
          {
            label: "Users Overview",
            to: "/dashboard/admin/users/overview",
            icon: MdGroup,
          },
          {
            label: "Users Reports",
            to: "/dashboard/admin/users/reports",
            icon: MdBarChart,
          },
          {
            label: "Economics",
            to: "/dashboard/admin/economics",
            icon: MdTrendingUp,
          },
          {
            label: "Cost & Labor",
            to: "/dashboard/admin/economics/changes",
            icon: MdBarChart,
          },
          {
            label: "Settings",
            to: "/dashboard/admin/settings",
            icon: MdSettings,
          },
        ]
      : []),
  ]

  async function handleLogout() {
    await logout()
    navigate("/login", { replace: true })
    onNavigate?.()
  }

  return (
    <Flex
      direction="column"
      h="100%"
      bg={bg}
      backdropFilter={surface === "transparent" ? "blur(18px)" : "none"}
      borderRight={surface === "transparent" ? "1px solid" : "none"}
      borderColor={surface === "transparent" ? borderColor : "transparent"}
      boxShadow={shadow}
      px={isCompact ? "16px" : "24px"}
      py="30px"
      transition="all 0.28s ease"
    >
      <Link as={RouterLink} to="/" _hover={{ textDecoration: "none" }} onClick={onNavigate}>
        <Flex align="center" justify={isCompact ? "center" : "flex-start"} gap="14px" px="8px" mb="40px">
          <Box
            h="48px"
            w="48px"
            borderRadius="18px"
            bg="linear-gradient(135deg, var(--chakra-colors-brand-400) 0%, var(--chakra-colors-brand-500) 100%)"
            display="flex"
            alignItems="center"
            justifyContent="center"
          >
            <Icon as={MdOutlineSpaceDashboard} color="white" boxSize="24px" />
          </Box>
          {!isCompact ? (
            <Box>
              <Text color={titleColor} fontWeight="900" fontSize="lg">
                Luxerra
              </Text>
            </Box>
          ) : null}
        </Flex>
      </Link>

      {!isCompact ? (
        <Text color={subtleText} fontSize="xs" textTransform="uppercase" letterSpacing="0.12em" px="8px" mb="14px">
          Workspace
        </Text>
      ) : null}

      <VStack spacing="8px" align="stretch">
        {navItems.map((item) => (
          <SidebarLink key={item.to} item={item} isCompact={isCompact} onNavigate={onNavigate} />
        ))}
      </VStack>

      <Spacer />

      <Box
        bg={userCardBg}
        borderRadius="24px"
        p={isCompact ? "12px" : "16px"}
        border="1px solid"
        borderColor={borderColor}
      >
        <Flex align="center" justify={isCompact ? "center" : "flex-start"} gap="12px" mb={isCompact ? "0px" : "16px"}>
          <Avatar
            name={user?.fullName || "Luxerra User"}
            src={user?.avatarUrl || undefined}
            size={isCompact ? "md" : "md"}
            bg="brand.500"
          />
          {!isCompact ? (
            <Box minW="0">
              <Text color={titleColor} fontWeight="700" fontSize="sm" noOfLines={1}>
                {user?.fullName || "User"}
              </Text>
              <Text color={subtleText} fontSize="xs" noOfLines={1}>
                {user?.email || "member@luxerra.com"}
              </Text>
            </Box>
          ) : null}
        </Flex>

        {isCompact ? (
          <Flex mt="12px" gap="8px" justify="center">
            <IconButton
              aria-label="Log out"
              icon={<Icon as={MdLogout} />}
              variant="light"
              onClick={handleLogout}
            />
          </Flex>
        ) : (
          <>
            <Button
              as={RouterLink}
              to="/"
              bg={backButtonBg}
              color={backButtonColor}
              w="100%"
              justifyContent="space-between"
              rightIcon={<Icon as={MdArrowOutward} />}
              mb="10px"
              onClick={onNavigate}
              _hover={{ bg: backButtonHoverBg }}
              _active={{ bg: backButtonHoverBg }}
            >
              Back to Site
            </Button>
            <Button
              bg={logoutButtonBg}
              color={logoutButtonColor}
              w="100%"
              justifyContent="space-between"
              rightIcon={<Icon as={MdLogout} />}
              onClick={handleLogout}
              _hover={{ bg: logoutButtonHoverBg, color: logoutButtonHoverColor }}
              _active={{ bg: logoutButtonHoverBg, color: logoutButtonHoverColor }}
            >
              Log Out
            </Button>
          </>
        )}
      </Box>
    </Flex>
  )
}

export default function DashboardSidebar({ isOpen, onClose }: DashboardSidebarProps) {
  const { sidebarWidthPx, isSidebarMinimized } = useDashboardConfigurator()
  const bg = useColorModeValue("white", "navy.800")

  return (
    <>
      <Box
        display={{ base: "none", xl: "block" }}
        position="fixed"
        minH="100%"
        h="100vh"
        w={`${sidebarWidthPx}px`}
        transition="width 0.28s ease"
      >
        <SidebarContent isCompact={isSidebarMinimized} />
      </Box>

      <Drawer isOpen={isOpen} onClose={onClose} placement="left">
        <DrawerOverlay />
        <DrawerContent w="285px" maxW="285px" bg={bg}>
          <DrawerBody maxW="285px" px="0rem" pb="0">
            <SidebarContent onNavigate={onClose} isCompact={false} />
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    </>
  )
}
