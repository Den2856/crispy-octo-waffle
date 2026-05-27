import { ChakraProvider } from "@chakra-ui/react"
import { useMemo } from "react"
import { DashboardConfiguratorProvider, useDashboardConfigurator } from "./configurator/DashboardConfiguratorContext"
import DashboardLayout from "./components/DashboardLayout"
import { createDashboardTheme } from "./theme/theme"

function DashboardRoot() {
  const { preset } = useDashboardConfigurator()
  const theme = useMemo(() => createDashboardTheme(preset), [preset])

  return (
    <ChakraProvider theme={theme}>
      <DashboardLayout />
    </ChakraProvider>
  )
}

export default function DashboardApp() {
  return (
    <DashboardConfiguratorProvider>
      <DashboardRoot />
    </DashboardConfiguratorProvider>
  )
}
