import {
  Box,
  Button,
  Badge,
  Flex,
  Grid,
  HStack,
  Icon,
  Spinner,
  Text,
  useColorModeValue,
  useToast,
} from "@chakra-ui/react"
import { useEffect, useMemo, useState } from "react"
import { MdCurrencyExchange, MdRefresh, MdSave, MdSettings } from "react-icons/md"
import { fetchAdminSettings, updateAdminSettings } from "../../api/settings"
import { useCurrency } from "../../context/Currency"
import type { AppSettings, BillingCurrency } from "../../types/settings"
import { formatCurrencyAmount } from "../../utils/currency"
import Card from "../components/Card"
import { DashboardNumberInput, DashboardSelect } from "../components/inputs"

const currencyOptions: Array<{ value: BillingCurrency; label: string }> = [
  { value: "USD", label: "USD · dollars" },
  { value: "RUB", label: "RUB · rubles" },
]

type PageState = {
  status: "loading" | "success" | "error"
  message: string
}

export default function AdminSettingsPage() {
  const toast = useToast()
  const { setSettings } = useCurrency()
  const [state, setState] = useState<PageState>({
    status: "loading",
    message: "",
  })
  const [form, setForm] = useState<AppSettings>({
    billingCurrency: "USD",
    rubExchangeRate: 92,
    updatedAt: null,
  })
  const [databaseSettings, setDatabaseSettings] = useState<AppSettings | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [isReloading, setIsReloading] = useState(false)

  const textColorPrimary = useColorModeValue("secondaryGray.900", "white")
  const textColorSecondary = useColorModeValue("secondaryGray.600", "secondaryGray.400")
  const mutedSurface = useColorModeValue("secondaryGray.300", "whiteAlpha.50")
  const borderColor = useColorModeValue("secondaryGray.200", "whiteAlpha.100")
  const activeCurrencyBg = useColorModeValue("brand.500", "brand.400")
  const inactiveCurrencyBg = useColorModeValue("secondaryGray.300", "whiteAlpha.100")
  const inactiveCurrencyColor = useColorModeValue("secondaryGray.900", "white")
  const inactiveCurrencyHoverBg = useColorModeValue("secondaryGray.400", "whiteAlpha.200")

  useEffect(() => {
    const controller = new AbortController()

    fetchAdminSettings(controller.signal)
      .then((settings) => {
        setForm(settings)
        setDatabaseSettings(settings)
        setSettings(settings)
        setState({ status: "success", message: "" })
      })
      .catch((error) => {
        if (error instanceof DOMException && error.name === "AbortError") {
          return
        }

        setState({
          status: "error",
          message: error instanceof Error ? error.message : "Failed to load settings.",
        })
      })

    return () => controller.abort()
  }, [setSettings])

  const hasUnsavedChanges =
    databaseSettings?.billingCurrency !== form.billingCurrency ||
    databaseSettings?.rubExchangeRate !== form.rubExchangeRate

  const previewRows = useMemo(
    () => [
      { label: "One-day tariff", base: "$650", value: formatCurrencyAmount(650, { settings: form }) },
      { label: "Airport delivery", base: "$160", value: formatCurrencyAmount(160, { settings: form }) },
      { label: "Premium insurance", base: "$95", value: formatCurrencyAmount(95, { settings: form }) },
    ],
    [form],
  )

  async function handleReloadFromDatabase() {
    setIsReloading(true)

    try {
      const settings = await fetchAdminSettings()
      setForm(settings)
      setDatabaseSettings(settings)
      setSettings(settings)
      toast({
        title: "Currency settings loaded from database",
        description: `Current database currency is ${settings.billingCurrency}.`,
        status: "info",
        duration: 2600,
        isClosable: true,
      })
    } catch (error) {
      toast({
        title: "Could not load settings",
        description: error instanceof Error ? error.message : "Try again.",
        status: "error",
        duration: 4200,
        isClosable: true,
      })
    } finally {
      setIsReloading(false)
    }
  }

  async function saveSettings(nextForm = form) {
    setIsSaving(true)

    try {
      const saved = await updateAdminSettings({
        billingCurrency: nextForm.billingCurrency,
        rubExchangeRate: nextForm.rubExchangeRate,
      })

      setForm(saved)
      setDatabaseSettings(saved)
      setSettings(saved)
      toast({
        title: "Currency settings saved",
        description: `Client prices now display in ${saved.billingCurrency}.`,
        status: "success",
        duration: 3500,
        isClosable: true,
      })
    } catch (error) {
      toast({
        title: "Could not save settings",
        description: error instanceof Error ? error.message : "Try again.",
        status: "error",
        duration: 4500,
        isClosable: true,
      })
    } finally {
      setIsSaving(false)
    }
  }

  async function handleCurrencySwitch(billingCurrency: BillingCurrency) {
    const nextForm = {
      ...form,
      billingCurrency,
    }

    setForm(nextForm)
    await saveSettings(nextForm)
  }

  if (state.status === "loading") {
    return (
      <Flex minH="420px" align="center" justify="center">
        <Spinner color="brand.400" size="xl" thickness="4px" />
      </Flex>
    )
  }

  if (state.status === "error") {
    return (
      <Card p="24px">
        <Text color="red.300" fontWeight="800">
          {state.message}
        </Text>
      </Card>
    )
  }

  return (
    <Box>
      <Flex align={{ base: "flex-start", md: "center" }} justify="space-between" gap="18px" mb="28px" direction={{ base: "column", md: "row" }}>
        <Box>
          <Text color={textColorSecondary} fontSize="sm" fontWeight="700" mb="6px">
            Admin / Settings
          </Text>
          <Text color={textColorPrimary} fontSize={{ base: "28px", md: "34px" }} fontWeight="900" lineHeight="1">
            Pricing Currency
          </Text>
        </Box>
        <HStack spacing="10px" wrap="wrap">
          <Badge
            px="13px"
            py="8px"
            borderRadius="999px"
            border="1px solid"
            borderColor={borderColor}
            bg={mutedSurface}
            color={textColorPrimary}
          >
            DB: {databaseSettings?.billingCurrency || "unknown"}
          </Badge>
          <Button
            leftIcon={<Icon as={MdRefresh} />}
            variant="light"
            onClick={() => void handleReloadFromDatabase()}
            isLoading={isReloading}
          >
            Reload from DB
          </Button>
          <Button
            leftIcon={<Icon as={MdSave} />}
            variant="brand"
            onClick={() => void saveSettings()}
            isLoading={isSaving}
            isDisabled={!hasUnsavedChanges}
          >
            Save settings
          </Button>
        </HStack>
      </Flex>

      <Grid templateColumns={{ base: "1fr", xl: "minmax(0, 0.95fr) minmax(360px, 0.55fr)" }} gap="20px">
        <Card p={{ base: "20px", md: "24px" }}>
          <Flex align="center" gap="14px" mb="22px">
            <Box
              h="48px"
              w="48px"
              borderRadius="16px"
              bg="rgba(67, 24, 255, 0.12)"
              display="grid"
              placeItems="center"
            >
              <Icon as={MdCurrencyExchange} color="brand.400" boxSize="24px" />
            </Box>
            <Box>
              <Text color={textColorPrimary} fontWeight="900" fontSize="lg">
                Billing display
              </Text>
              <Text color={textColorSecondary} fontSize="sm">
                Base values stay unchanged; the selected currency controls client-facing prices.
              </Text>
            </Box>
          </Flex>

          <Box
            border="1px solid"
            borderColor={borderColor}
            borderRadius="22px"
            p="8px"
            mb="18px"
          >
            <Grid templateColumns="1fr 1fr" gap="8px">
              {currencyOptions.map((option) => {
                const isActive = form.billingCurrency === option.value

                return (
                  <Button
                    key={option.value}
                    h="56px"
                    borderRadius="16px"
                    bg={isActive ? activeCurrencyBg : inactiveCurrencyBg}
                    color={isActive ? "white" : inactiveCurrencyColor}
                    border="1px solid"
                    borderColor={isActive ? activeCurrencyBg : borderColor}
                    fontWeight="900"
                    onClick={() => void handleCurrencySwitch(option.value)}
                    isLoading={isSaving && isActive}
                    _hover={{ bg: isActive ? activeCurrencyBg : inactiveCurrencyHoverBg }}
                    _active={{ bg: isActive ? activeCurrencyBg : inactiveCurrencyHoverBg }}
                  >
                    {option.value === "USD" ? "USD · Dollars" : "RUB · Rubles"}
                  </Button>
                )
              })}
            </Grid>
          </Box>

          <Grid templateColumns={{ base: "1fr", md: "1fr 1fr" }} gap="16px">
            <Box>
              <Text color={textColorPrimary} fontSize="sm" fontWeight="800" mb="8px">
                Pricing currency
              </Text>
              <DashboardSelect
                value={form.billingCurrency}
                options={currencyOptions}
                onChange={(billingCurrency) => setForm((current) => ({ ...current, billingCurrency }))}
              />
              <Text color={textColorSecondary} fontSize="xs" mt="8px">
                Quick buttons above save the selected currency directly to the database.
              </Text>
            </Box>

            <Box>
              <Text color={textColorPrimary} fontSize="sm" fontWeight="800" mb="8px">
                RUB rate for 1 USD
              </Text>
              <DashboardNumberInput
                value={form.rubExchangeRate}
                min={1}
                step={0.5}
                precision={2}
                onChange={(_, value) =>
                  setForm((current) => ({
                    ...current,
                    rubExchangeRate: Number.isNaN(value) ? current.rubExchangeRate : value,
                  }))
                }
                placeholder="92"
              />
            </Box>
          </Grid>
        </Card>

        <Card p={{ base: "20px", md: "24px" }}>
          <Flex align="center" gap="14px" mb="22px">
            <Box
              h="48px"
              w="48px"
              borderRadius="16px"
              bg="rgba(41, 204, 106, 0.12)"
              display="grid"
              placeItems="center"
            >
              <Icon as={MdSettings} color="green.300" boxSize="24px" />
            </Box>
            <Box>
              <Text color={textColorPrimary} fontWeight="900" fontSize="lg">
                Preview
              </Text>
              <Text color={textColorSecondary} fontSize="sm">
                How existing base prices will look on the client.
              </Text>
            </Box>
          </Flex>

          <Box bg={mutedSurface} borderRadius="20px" p="16px">
            {previewRows.map((row) => (
              <Flex key={row.label} align="center" justify="space-between" gap="14px" py="10px">
                <Box>
                  <Text color={textColorPrimary} fontSize="sm" fontWeight="800">
                    {row.label}
                  </Text>
                  <Text color={textColorSecondary} fontSize="xs" fontWeight="700">
                    Base {row.base}
                  </Text>
                </Box>
                <Text color={textColorPrimary} fontSize="md" fontWeight="900">
                  {row.value}
                </Text>
              </Flex>
            ))}
          </Box>
        </Card>
      </Grid>
    </Box>
  )
}
