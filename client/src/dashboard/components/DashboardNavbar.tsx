import { Avatar, Box, Breadcrumb, BreadcrumbItem, BreadcrumbLink, Button, Flex, Icon, IconButton, Menu, MenuButton, MenuItem, MenuList, Text, useColorMode, useColorModeValue, } from "@chakra-ui/react"
import { Link as RouterLink, useLocation, useNavigate } from "react-router-dom"
import { IoMdMoon, IoMdSunny } from "react-icons/io"
import { MdMenu } from "react-icons/md"
import { useAuth } from "../../context/Auth"
import { useDashboardConfigurator } from "../configurator/DashboardConfiguratorContext"

type DashboardNavbarProps = {
  onOpen: () => void
}

function getTitle(pathname: string) {
  if (pathname.includes("/billing")) {
    return "Loyalty & Billing"
  }

  if (pathname.includes("/cards")) {
    return "Payment Cards"
  }

  if (pathname.includes("/calendar")) {
    return "Calendar"
  }

  if (pathname.includes("/admin/users/overview")) {
    return "Users Overview"
  }

  if (pathname.includes("/admin/users/reports")) {
    return "Users Reports"
  }

  if (pathname.includes("/admin/settings")) {
    return "Settings"
  }

  if (pathname.includes("/admin/bookings")) {
    return "Booking Management"
  }



  if (pathname.includes("/admin/fleet")) {
    return "Fleet Status"
  }  
  
  if (pathname.includes("/admin/promocodes")) {
    return "Promo Codes"
  }

  if (pathname.includes("/admin/payments")) {
    return "Payments"
  }

  if (pathname.includes("/admin/availability-blocks")) {
    return "Availability Blocks"
  }

  if (pathname.includes("/admin/maintenance-records")) {
    return "Maintenance Records"
  }

  if (pathname.includes("/admin/damage-reports")) {
    return "Damage Reports"
  }



  if (pathname === "/dashboard/admin/404" || pathname.startsWith("/dashboard/admin/")) {
    return "404"
  }

  if (pathname.includes("/bookings/")) {
    return "Booking Details"
  }

  if (pathname.includes("/profile")) {
    return "Profile"
  }



  if (pathname.startsWith("/dashboard/")) {
    return "404"
  }

  return "Dashboard"
}

export default function DashboardNavbar({ onOpen }: DashboardNavbarProps) {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const { colorMode, toggleColorMode } = useColorMode()
  const { sidebarWidthPx, surface } = useDashboardConfigurator()

  const title = getTitle(location.pathname)
  const mainText = useColorModeValue("navy.700", "white")
  const secondaryText = useColorModeValue("gray.700", "white")
  const navbarBg = useColorModeValue(
    surface === "transparent" ? "rgba(244, 247, 254, 0.56)" : "rgba(244, 247, 254, 0.72)",
    surface === "transparent" ? "rgba(11, 20, 55, 0.52)" : "rgba(11, 20, 55, 0.65)",
  )
  const shadow = useColorModeValue(
    surface === "transparent" ? "0px 18px 40px rgba(112, 144, 176, 0.04)" : "0px 18px 40px rgba(112, 144, 176, 0.08)",
    "unset",
  )
  const menuBg = useColorModeValue("white", "rgba(17, 28, 68, 0.94)")
  const borderColor = useColorModeValue("#E6ECFA", "rgba(135, 140, 189, 0.3)")
  const subtleText = useColorModeValue("secondaryGray.600", "secondaryGray.500")
  const menuItemColor = useColorModeValue("secondaryGray.900", "white")
  const logoutColor = useColorModeValue("red.600", "red.500")
  const logoutHoverColor = useColorModeValue("red.600", "red.100")
  const backItemBg = useColorModeValue("secondaryGray.300", "whiteAlpha.100")
  const backItemHoverBg = useColorModeValue("secondaryGray.400", "whiteAlpha.200")
  const logoutItemBg = useColorModeValue("secondaryGray.300", "rgba(238, 93, 80, 0.12)")
  const logoutItemHoverBg = useColorModeValue("secondaryGray.400", "rgba(238, 93, 80, 0.2)")

  async function handleLogout() {
    await logout()
    navigate("/login", { replace: true })
  }

  return (
    <Box
      position="fixed"
      boxShadow={shadow}
      bg={navbarBg}
      backdropFilter="blur(20px)"
      borderRadius="16px"
      borderWidth="1.5px"
      borderStyle="solid"
      borderColor="transparent"
      transition="box-shadow 0.25s linear, background-color 0.25s linear"
      minH="75px"
      mx="auto"
      pb="8px"
      right={{ base: "12px", md: "30px", xl: "30px" }}
      px={{ sm: "15px", md: "10px" }}
      ps={{ xl: "12px" }}
      pt="8px"
      top={{ base: "12px", md: "16px", xl: "18px" }}
      w={{
        base: "calc(100vw - 24px)",
        md: "calc(100vw - 68px)",
        xl: `calc(100vw - ${sidebarWidthPx + 50}px)`,
        "2xl": `calc(100vw - ${sidebarWidthPx + 65}px)`,
      }}
      zIndex="20"
    >
      <Flex
        w="100%"
        flexDirection={{ base: "column", md: "row" }}
        alignItems={{ xl: "center" }}
        gap={{ base: "12px", md: "0px" }}
      >
        <Box mb={{ base: "0px", md: "0px" }}>
          <Breadcrumb>
            <BreadcrumbItem color={secondaryText} fontSize="sm" mb="5px">
              <BreadcrumbLink as={RouterLink} to="/dashboard/profile" color={secondaryText}>
                Pages
              </BreadcrumbLink>
            </BreadcrumbItem>

            <BreadcrumbItem color={secondaryText} fontSize="sm">
              <BreadcrumbLink as={RouterLink} to={location.pathname} color={secondaryText}>
                {title}
              </BreadcrumbLink>
            </BreadcrumbItem>
          </Breadcrumb>

          <Text color={mainText} fontWeight="bold" fontSize={{ base: "2xl", md: "34px" }}>
            {title}
          </Text>
        </Box>

        <Flex
          ms={{ md: "auto" }}
          w={{ base: "100%", md: "auto" }}
          alignItems="center"
          justifyContent={{ base: "space-between", md: "flex-end" }}
          gap="10px"
        >
          <IconButton
            aria-label="Open dashboard menu"
            display={{ base: "inline-flex", xl: "none" }}
            icon={<Icon as={MdMenu} boxSize="18px" />}
            variant="light"
            onClick={onOpen}
          />

          <IconButton
            aria-label="Toggle dashboard theme"
            icon={<Icon as={colorMode === "light" ? IoMdMoon : IoMdSunny} boxSize="18px" />}
            variant="light"
            onClick={toggleColorMode}
          />

          <Menu autoSelect={false}>
            <MenuButton
              as={Button}
              variant="light"
              h="56px"
              px={{ base: "10px", md: "12px" }}
            >
              <Flex align="center" gap="12px">
                <Avatar
                  name={user?.fullName || "Luxerra User"}
                  src={user?.avatarUrl || undefined}
                  size="sm"
                  bg="brand.500"
                />
                <Box display={{ base: "none", md: "block" }} textAlign="left" minW="0">
                  <Text color={mainText} fontSize="sm" fontWeight="700" noOfLines={1}>
                    {user?.fullName || "User"}
                  </Text>
                  <Text color={subtleText} fontSize="xs" noOfLines={1}>
                    {user?.email || "member@luxerra.com"}
                  </Text>
                </Box>
              </Flex>
            </MenuButton>
            <MenuList
              boxShadow={shadow}
              p="10px"
              mt="10px"
              borderRadius="20px"
              bg={menuBg}
              border="1px solid"
              borderColor={borderColor}
              backdropFilter="blur(24px)"
            >
              <Flex w="100%" mb="6px">
                <Text
                  ps="12px"
                  pt="10px"
                  pb="8px"
                  w="100%"
                  borderBottom="1px solid"
                  borderColor={borderColor}
                  fontSize="sm"
                  fontWeight="700"
                  color={mainText}
                >
                  Dashboard Settings
                </Text>
              </Flex>
              {/*
                <MenuItem as={RouterLink} to="/dashboard/billing" borderRadius="12px">
                  Billing
                </MenuItem>
                <MenuItem as={RouterLink} to="/dashboard/calendar" borderRadius="12px">
                  Calendar
                </MenuItem>
                <MenuItem as={RouterLink} to="/dashboard/profile" borderRadius="12px">
                  Profile
                </MenuItem>
                {user?.role === "admin" ? (
                  <>
                    <MenuItem as={RouterLink} to="/dashboard/admin/bookings" borderRadius="12px">
                      Booking Management
                    </MenuItem>
                    <MenuItem as={RouterLink} to="/dashboard/admin/fleet" borderRadius="12px">
                      Fleet Status
                    </MenuItem>
                    <MenuItem as={RouterLink} to="/dashboard/admin/users/overview" borderRadius="12px">
                      Users Overview
                    </MenuItem>
                    <MenuItem as={RouterLink} to="/dashboard/admin/users/reports" borderRadius="12px">
                      Users Reports
                    </MenuItem>
                  </>
                ) : null}
              */}
              <MenuItem
                as={RouterLink}
                to="/"
                borderRadius="12px"
                bg={backItemBg}
                color={menuItemColor}
                _hover={{ bg: backItemHoverBg }}
                _focus={{ bg: backItemHoverBg }}
                _active={{ bg: backItemHoverBg }}
              >
                Back to Site
              </MenuItem>
              <MenuItem
                mt="6px"
                bg={logoutItemBg}
                color={logoutColor}
                borderRadius="12px"
                _hover={{ bg: logoutItemHoverBg, color: logoutHoverColor }}
                _focus={{ bg: logoutItemHoverBg, color: logoutHoverColor }}
                _active={{ bg: logoutItemHoverBg, color: logoutHoverColor }}
                onClick={handleLogout}
              >
                Log Out
              </MenuItem>
            </MenuList>
          </Menu>
        </Flex>
      </Flex>
    </Box>
  )
}
