import { Box, Text, useDisclosure, useColorModeValue } from "@chakra-ui/react"
import { Outlet } from "react-router-dom"
import { useDashboardConfigurator } from "../configurator/DashboardConfiguratorContext"
import FixedThemeToggle from "./FixedThemeToggle"
import DashboardNavbar from "./DashboardNavbar"
import DashboardSidebar from "./DashboardSidebar"

export default function DashboardLayout() {
  const { isOpen, onOpen, onClose } = useDisclosure()
  const { presetConfig, sidebarWidthPx, surface } = useDashboardConfigurator()
  const bg = useColorModeValue("secondaryGray.300", "navy.900")
  const footerColor = useColorModeValue("secondaryGray.600", "secondaryGray.500")
  const surfaceBackground = useColorModeValue(
    `radial-gradient(circle at top right, ${presetConfig.brand100} 0%, #F4F7FE 42%, #F4F7FE 100%)`,
    `radial-gradient(circle at top right, ${presetConfig.primary}22 0%, #0B1437 38%, #0B1437 100%)`,
  )

  return (
    <Box minH="100vh" bg={bg} backgroundImage={surface === "transparent" ? surfaceBackground : "none"}>
      <DashboardSidebar isOpen={isOpen} onClose={onClose} />
      <Box
        float="right"
        minHeight="100vh"
        height="100%"
        overflow="auto"
        position="relative"
        maxHeight="100%"
        w={{ base: "100%", xl: `calc(100% - ${sidebarWidthPx}px)` }}
        maxWidth={{ base: "100%", xl: `calc(100% - ${sidebarWidthPx}px)` }}
        transition="all 0.33s cubic-bezier(0.685, 0.0473, 0.346, 1)"
      >
        <DashboardNavbar onOpen={onOpen} />
        <Box mx="auto" p={{ base: "20px", md: "30px" }} pe="20px" minH="100vh" pt={{ base: "110px", md: "120px" }}>
          <Outlet />
          <Text mt="24px" textAlign="center" fontSize="sm" color={footerColor}>
            Luxerra dashboard theme imported from Horizon UI and scoped to the admin area only.
          </Text>
        </Box>
      </Box>
      <FixedThemeToggle />
    </Box>
  )
}
