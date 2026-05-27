import { Box, Button, Drawer, DrawerBody, DrawerContent, DrawerHeader, DrawerOverlay, Flex, Grid, Icon, IconButton, Text, useColorMode, useColorModeValue, } from "@chakra-ui/react"
import { useEffect, useMemo, useState, type ReactNode } from "react"
import { MdCheck, MdClose, MdFullscreen, MdSettings } from "react-icons/md"
import { useDashboardConfigurator } from "../configurator/DashboardConfiguratorContext"
import { dashboardPresets, type DashboardPreset, type DashboardSidebarMode } from "../configurator/presets"

function ConfigOptionCard({ title, isActive, onClick, children, }: { title: string, isActive: boolean, onClick: () => void, children: ReactNode }) {

  const borderColor = useColorModeValue("secondaryGray.200", "whiteAlpha.100")
  const activeBorderColor = useColorModeValue("brand.400", "brand.400")
  const titleColor = useColorModeValue("secondaryGray.900", "white")
  const activeBg = useColorModeValue("white", "navy.700")

  return (
    <Box
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault()
          onClick()
        }
      }}
      bg={activeBg}
      borderRadius="18px"
      border="1px solid"
      borderColor={isActive ? activeBorderColor : borderColor}
      p="14px"
      cursor="pointer"
      transition="all 0.2s ease"
      _hover={{
        borderColor: activeBorderColor,
        transform: "translateY(-1px)",
      }}
    >
      <Flex justify="space-between" align="center" mb="12px">
        <Text color={titleColor} fontWeight="700" fontSize="sm">
          {title}
        </Text>
        <Flex
          align="center"
          justify="center"
          w="18px"
          h="18px"
          borderRadius="999px"
          border="1.5px solid"
          borderColor={isActive ? "brand.400" : borderColor}
          bg={isActive ? "brand.400" : "transparent"}
        >
          {isActive ? <Icon as={MdCheck} color="white" boxSize="12px" /> : null}
        </Flex>
      </Flex>
      {children}
    </Box>
  )
}

function LightPreview() {
  return (
    <Box borderRadius="14px" bg="#F4F7FE" p="10px" border="1px solid #E6ECFA">
      <Box bg="white" borderRadius="10px" p="10px" boxShadow="0px 8px 18px rgba(112, 144, 176, 0.12)">
        <Box h="6px" borderRadius="999px" bg="#E6ECFA" mb="8px" w="60%" />
        <Box h="6px" borderRadius="999px" bg="#EEF2FF" w="42%" />
      </Box>
    </Box>
  )
}

function DarkPreview() {
  return (
    <Box borderRadius="14px" bg="#0B1437" p="10px" border="1px solid rgba(255,255,255,0.06)">
      <Box bg="#1B254B" borderRadius="10px" p="10px">
        <Box h="6px" borderRadius="999px" bg="rgba(255,255,255,0.18)" mb="8px" w="60%" />
        <Box h="6px" borderRadius="999px" bg="rgba(255,255,255,0.12)" w="42%" />
      </Box>
    </Box>
  )
}

function FilledPreview() {
  return (
    <Box borderRadius="14px" bg="#F4F7FE" p="10px" border="1px solid #E6ECFA">
      <Box bg="white" borderRadius="10px" p="12px" h="56px">
        <Box h="6px" borderRadius="999px" bg="#E6ECFA" mb="8px" w="64%" />
        <Box h="6px" borderRadius="999px" bg="#EEF2FF" w="44%" />
      </Box>
    </Box>
  )
}

function TransparentPreview() {
  return (
    <Box borderRadius="14px" bg="linear-gradient(135deg, rgba(117,81,255,0.08) 0%, #F4F7FE 100%)" p="10px" border="1px solid #E6ECFA">
      <Box bg="rgba(255,255,255,0.55)" backdropFilter="blur(10px)" borderRadius="10px" p="12px" h="56px" border="1px solid rgba(230,236,250,0.9)">
        <Box h="6px" borderRadius="999px" bg="#E6ECFA" mb="8px" w="64%" />
        <Box h="6px" borderRadius="999px" bg="#EEF2FF" w="44%" />
      </Box>
    </Box>
  )
}

function SidebarPreview({
  mode,
  accentColor,
}: {
  mode: DashboardSidebarMode
  accentColor: string
}) {
  return (
    <Box borderRadius="14px" bg="#F4F7FE" p="8px" border="1px solid #E6ECFA" h="88px">
      <Flex h="100%" gap="8px">
        <Box
          w={mode === "default" ? "36%" : "18%"}
          borderRadius="12px"
          bg="white"
          border="1px solid #E6ECFA"
          p="8px"
          transition="all 0.2s ease"
        >
          <Box h="6px" borderRadius="999px" bg={accentColor} mb="8px" />
          <Box h="6px" borderRadius="999px" bg="#EEF2FF" mb="6px" />
          <Box h="6px" borderRadius="999px" bg="#EEF2FF" />
        </Box>
        <Flex flex="1" direction="column" gap="8px">
          <Box flex="1" borderRadius="12px" bg="white" border="1px solid #E6ECFA" />
          <Box flex="1" borderRadius="12px" bg="white" border="1px solid #E6ECFA" />
        </Flex>
      </Flex>
    </Box>
  )
}

export default function FixedThemeToggle() {
  const { colorMode, toggleColorMode } = useColorMode()
  const {
    closeConfigurator,
    isConfiguratorOpen,
    openConfigurator,
    preset,
    presetConfig,
    setPreset,
    setSidebarMode,
    setSurface,
    sidebarMode,
    surface,
  } = useDashboardConfigurator()
  const [isFullscreen, setIsFullscreen] = useState(
    typeof document !== "undefined" ? Boolean(document.fullscreenElement) : false,
  )
  const drawerBg = useColorModeValue("white", "navy.800")
  const borderColor = useColorModeValue("secondaryGray.200", "whiteAlpha.100")
  const sectionTitle = useColorModeValue("secondaryGray.900", "white")
  const sectionText = useColorModeValue("secondaryGray.600", "secondaryGray.500")
  const floatingButtonGradient = useMemo(
    () => `linear-gradient(135deg, ${presetConfig.primary} 0%, ${presetConfig.secondary} 100%)`,
    [presetConfig.primary, presetConfig.secondary],
  )

  useEffect(() => {
    function handleFullscreenChange() {
      setIsFullscreen(Boolean(document.fullscreenElement))
    }

    document.addEventListener("fullscreenchange", handleFullscreenChange)

    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange)
    }
  }, [])

  async function toggleFullscreen() {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen()
        setIsFullscreen(true)
        return
      }

      await document.exitFullscreen()
      setIsFullscreen(false)
    } catch {
      setIsFullscreen(Boolean(document.fullscreenElement))
    }
  }

  function setDesiredColorMode(nextMode: "light" | "dark") {
    if (colorMode !== nextMode) {
      toggleColorMode()
    }
  }

  return (
    <>
      <Button
        h="60px"
        w="60px"
        bg={floatingButtonGradient}
        zIndex="99"
        position="fixed"
        right="35px"
        bottom="30px"
        border="1px solid"
        borderColor={presetConfig.primary}
        borderRadius="50px"
        onClick={openConfigurator}
        display="flex"
        p="0px"
        alignItems="center"
        justifyContent="center"
        _hover={{ transform: "translateY(-2px)" }}
        _active={{ transform: "translateY(0px)" }}
      >
        <Icon h="24px" w="24px" color="white" as={MdSettings} />
      </Button>

      <Drawer isOpen={isConfiguratorOpen} onClose={closeConfigurator} placement="right" size="xs">
        <DrawerOverlay bg="rgba(15, 23, 42, 0.24)" />
        <DrawerContent
          bg={drawerBg}
          borderLeft="1px solid"
          borderColor={borderColor}
          boxShadow="0px 18px 40px rgba(112, 144, 176, 0.12)"
        >
          <DrawerHeader borderBottom="1px solid" borderColor={borderColor} py="20px" px="20px">
            <Flex align="center" justify="space-between" gap="12px">
              <Flex align="center" gap="14px">
                <Flex
                  align="center"
                  justify="center"
                  w="44px"
                  h="44px"
                  borderRadius="999px"
                  bg={floatingButtonGradient}
                >
                  <Icon as={MdSettings} color="white" boxSize="22px" />
                </Flex>
                <Box>
                  <Text color={sectionTitle} fontWeight="800" fontSize="xl">
                    Configurator
                  </Text>
                  <Text color={sectionText} fontSize="sm">
                    Luxerra Dashboard
                  </Text>
                </Box>
              </Flex>
              <IconButton
                aria-label="Close configurator"
                icon={<Icon as={MdClose} />}
                variant="light"
                onClick={closeConfigurator}
              />
            </Flex>
          </DrawerHeader>

          <DrawerBody px="20px" py="20px">
            <Text color={sectionTitle} fontWeight="700" mb="12px">
              Color Mode
            </Text>
            <Grid templateColumns="repeat(2, 1fr)" gap="12px" mb="22px">
              <ConfigOptionCard title="Light" isActive={colorMode === "light"} onClick={() => setDesiredColorMode("light")}>
                <LightPreview />
              </ConfigOptionCard>
              <ConfigOptionCard title="Dark" isActive={colorMode === "dark"} onClick={() => setDesiredColorMode("dark")}>
                <DarkPreview />
              </ConfigOptionCard>
            </Grid>

            <Text color={sectionTitle} fontWeight="700" mb="12px">
              Contrast
            </Text>
            <Grid templateColumns="repeat(2, 1fr)" gap="12px" mb="22px">
              <ConfigOptionCard title="Transparent" isActive={surface === "transparent"} onClick={() => setSurface("transparent")}>
                <TransparentPreview />
              </ConfigOptionCard>
              <ConfigOptionCard title="Filled" isActive={surface === "filled"} onClick={() => setSurface("filled")}>
                <FilledPreview />
              </ConfigOptionCard>
            </Grid>

            <Text color={sectionTitle} fontWeight="700" mb="12px">
              Sidebar
            </Text>
            <Grid templateColumns="repeat(2, 1fr)" gap="12px" mb="22px">
              <ConfigOptionCard title="Default" isActive={sidebarMode === "default"} onClick={() => setSidebarMode("default")}>
                <SidebarPreview mode="default" accentColor={presetConfig.primary} />
              </ConfigOptionCard>
              <ConfigOptionCard title="Minimized" isActive={sidebarMode === "minimized"} onClick={() => setSidebarMode("minimized")}>
                <SidebarPreview mode="minimized" accentColor={presetConfig.primary} />
              </ConfigOptionCard>
            </Grid>

            <Text color={sectionTitle} fontWeight="700" mb="12px">
              Color Presets
            </Text>
            <Grid templateColumns="repeat(3, 1fr)" gap="12px" mb="22px">
              {dashboardPresets.map((item) => (
                <Button
                  key={item.id}
                  variant="light"
                  h="52px"
                  borderRadius="18px"
                  border="1px solid"
                  borderColor={preset === item.id ? "brand.400" : borderColor}
                  onClick={() => setPreset(item.id as DashboardPreset)}
                >
                  <Flex
                    align="center"
                    justify="center"
                    w="16px"
                    h="16px"
                    borderRadius="999px"
                    bg={`linear-gradient(135deg, ${item.primary} 0%, ${item.secondary} 100%)`}
                    boxShadow={`0px 0px 20px ${item.primary}33`}
                  />
                </Button>
              ))}
            </Grid>

            <Box borderTop="1px solid" borderColor={borderColor} pt="18px">
              <Button
                variant="light"
                w="100%"
                justifyContent="center"
                gap="8px"
                leftIcon={<Icon as={MdFullscreen} />}
                onClick={toggleFullscreen}
              >
                {isFullscreen ? "Exit fullscreen" : "Fullscreen mode"}
              </Button>
            </Box>
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    </>
  )
}
