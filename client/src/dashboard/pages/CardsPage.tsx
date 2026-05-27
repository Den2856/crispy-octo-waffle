import {
  Badge,
  Box,
  Button,
  Flex,
  FormControl,
  FormLabel,
  Grid,
  HStack,
  Icon,
  InputGroup,
  InputRightElement,
  SimpleGrid,
  Spinner,
  Text,
  VStack,
  useBreakpointValue,
  useColorModeValue,
  useToast,
} from "@chakra-ui/react"
import { AnimatePresence, motion } from "framer-motion"
import { useCallback, useEffect, useMemo, useState } from "react"
import { MdAccountBalanceWallet, MdAddCard, MdCreditCard, MdDeleteOutline, MdLock, MdStar, MdVerifiedUser } from "react-icons/md"
import {
  createPaymentCard,
  deletePaymentCard,
  getMyPaymentCards,
  setDefaultPaymentCard,
  type PaymentCard,
  type PaymentCardBrand,
} from "../../api/paymentCards"
import { CreditCard } from "@/components/shared-assets/credit-card"
import Card from "../components/Card"
import { DashboardCheckbox, DashboardInput } from "../components/inputs"

const MotionFlex = motion(Flex)

type CardsState = {
  status: "loading" | "success" | "error"
  cards: PaymentCard[]
  message: string
}

type CardFormState = {
  holderName: string
  cardNumber: string
  expiry: string
  cvv: string
  makeDefault: boolean
  consentAccepted: boolean
}

const emptyForm: CardFormState = {
  holderName: "",
  cardNumber: "",
  expiry: "",
  cvv: "",
  makeDefault: true,
  consentAccepted: false,
}

function normalizeCardNumber(value: string): string {
  return value.replace(/\D/g, "").slice(0, 19)
}

function formatCardNumber(value: string): string {
  return normalizeCardNumber(value)
    .replace(/(.{4})/g, "$1 ")
    .trim()
}

function formatExpiry(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 4)

  if (digits.length <= 2) {
    return digits
  }

  return `${digits.slice(0, 2)}/${digits.slice(2)}`
}

function parseExpiry(value: string): { month: number; year: number } | null {
  const match = /^(\d{2})\/(\d{2})$/.exec(value)

  if (!match) {
    return null
  }

  const month = Number(match[1])
  const year = 2000 + Number(match[2])

  if (month < 1 || month > 12) {
    return null
  }

  return {
    month,
    year,
  }
}

function detectCardBrand(cardNumber: string): PaymentCardBrand {
  if (/^4/.test(cardNumber)) {
    return "visa"
  }

  if (/^(5[1-5]|2(2[2-9]|[3-6]|7[01]|720))/.test(cardNumber)) {
    return "mastercard"
  }

  if (/^220[0-4]/.test(cardNumber)) {
    return "mir"
  }

  if (/^3[47]/.test(cardNumber)) {
    return "amex"
  }

  return "unknown"
}

function isValidLuhn(value: string): boolean {
  const digits = normalizeCardNumber(value)

  if (digits.length < 13) {
    return false
  }

  let sum = 0
  let shouldDouble = false

  for (let index = digits.length - 1; index >= 0; index -= 1) {
    let digit = Number(digits[index])

    if (shouldDouble) {
      digit *= 2

      if (digit > 9) {
        digit -= 9
      }
    }

    sum += digit
    shouldDouble = !shouldDouble
  }

  return sum % 10 === 0
}

function getCardExpiration(card: PaymentCard): string {
  return `${String(card.expiryMonth).padStart(2, "0")}/${String(card.expiryYear).slice(-2)}`
}

function getPreviewExpiration(expiry: string): string {
  return /^\d{2}\/\d{2}$/.test(expiry) ? expiry : "MM/YY"
}

function createClientToken(brand: PaymentCardBrand, last4: string): string {
  const randomPart =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`

  return `mock_${brand}_${last4}_${randomPart}`
}

export default function CardsPage() {
  const toast = useToast()
  const [state, setState] = useState<CardsState>({
    status: "loading",
    cards: [],
    message: "",
  })
  const [form, setForm] = useState<CardFormState>(emptyForm)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [actionCardId, setActionCardId] = useState<string | null>(null)

  const textColorPrimary = useColorModeValue("secondaryGray.900", "white")
  const textColorSecondary = useColorModeValue("secondaryGray.600", "secondaryGray.400")
  const borderColor = useColorModeValue("secondaryGray.200", "whiteAlpha.100")
  const mutedSurface = useColorModeValue("secondaryGray.300", "whiteAlpha.50")
  const panelBg = useColorModeValue("rgba(255,255,255,0.7)", "rgba(255,255,255,0.04)")
  const heroBg = useColorModeValue(
    "linear-gradient(135deg, rgba(8, 8, 8, 0.96) 0%, rgba(26, 26, 26, 0.92) 56%, rgba(1, 181, 116, 0.28) 100%)",
    "linear-gradient(135deg, rgba(8, 8, 8, 0.98) 0%, rgba(17, 28, 68, 0.88) 58%, rgba(1, 181, 116, 0.22) 100%)",
  )
  const brandColor = "brand.400"
  const previewCardWidth = useBreakpointValue({ base: 286, md: 360, "2xl": 410 }) ?? 316
  const savedCardWidth = useBreakpointValue({ base: 286, md: 250, "2xl": 282 }) ?? 250

  const loadCards = useCallback(async (signal?: AbortSignal) => {
    setState((current) => ({
      ...current,
      status: "loading",
      message: "",
    }))

    try {
      const cards = await getMyPaymentCards(signal)
      setState({
        status: "success",
        cards,
        message: "",
      })
    } catch (error) {
      if (signal?.aborted) {
        return
      }

      setState({
        status: "error",
        cards: [],
        message: error instanceof Error ? error.message : "Failed to load payment cards.",
      })
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()

    void loadCards(controller.signal)

    return () => controller.abort()
  }, [loadCards])

  const previewBrand = useMemo(() => detectCardBrand(form.cardNumber), [form.cardNumber])
  const previewNumber = form.cardNumber ? formatCardNumber(form.cardNumber) : "1234 1234 1234 1234"
  const previewHolder = form.holderName.trim() ? form.holderName.trim().toUpperCase() : "CARD HOLDER"

  async function refreshCardsAfterAction() {
    const cards = await getMyPaymentCards()
    setState({
      status: "success",
      cards,
      message: "",
    })
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const expiry = parseExpiry(form.expiry)

    if (!form.holderName.trim()) {
      toast({ title: "Card holder name is required.", status: "error" })
      return
    }

    if (!isValidLuhn(form.cardNumber)) {
      toast({ title: "Card number is invalid.", status: "error" })
      return
    }

    if (!expiry) {
      toast({ title: "Card expiry date is invalid.", status: "error" })
      return
    }

    if (!/^\d{3,4}$/.test(form.cvv)) {
      toast({ title: "Security code is invalid.", status: "error" })
      return
    }

    if (!form.consentAccepted) {
      toast({ title: "Consent is required to link a card.", status: "error" })
      return
    }

    const last4 = form.cardNumber.slice(-4)
    const brand = detectCardBrand(form.cardNumber)

    setIsSubmitting(true)

    try {
      await createPaymentCard({
        provider: "mock_tokenized",
        providerCardToken: createClientToken(brand, last4),
        brand,
        last4,
        holderName: form.holderName,
        expiryMonth: expiry.month,
        expiryYear: expiry.year,
        makeDefault: form.makeDefault,
        consentAccepted: form.consentAccepted,
      })
      setForm(emptyForm)
      await refreshCardsAfterAction()
      toast({ title: "Card linked to your account.", status: "success" })
    } catch (error) {
      toast({
        title: error instanceof Error ? error.message : "Failed to link card.",
        status: "error",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleSetDefault(cardId: string) {
    setActionCardId(cardId)

    try {
      await setDefaultPaymentCard(cardId)
      await refreshCardsAfterAction()
      toast({ title: "Default card updated.", status: "success" })
    } catch (error) {
      toast({
        title: error instanceof Error ? error.message : "Failed to update card.",
        status: "error",
      })
    } finally {
      setActionCardId(null)
    }
  }

  async function handleDelete(cardId: string) {
    setActionCardId(cardId)

    try {
      await deletePaymentCard(cardId)
      await refreshCardsAfterAction()
      toast({ title: "Card removed.", status: "success" })
    } catch (error) {
      toast({
        title: error instanceof Error ? error.message : "Failed to remove card.",
        status: "error",
      })
    } finally {
      setActionCardId(null)
    }
  }

  return (
    <AnimatePresence>
      <MotionFlex
        direction="column"
        gap="20px"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Card p={{ base: "18px", md: "22px" }} overflow="hidden">
          <Flex
            align={{ base: "flex-start", lg: "center" }}
            justify="space-between"
            gap="18px"
            direction={{ base: "column", lg: "row" }}
          >
            <Flex align="center" gap="14px">
              <Flex w="52px" h="52px" borderRadius="18px" align="center" justify="center" bg={mutedSurface}>
                <Icon as={MdAccountBalanceWallet} color={brandColor} boxSize="26px" />
              </Flex>
              <Box>
                <Text color={textColorPrimary} fontWeight="900" fontSize={{ base: "xl", md: "2xl" }}>
                  Payment wallet
                </Text>
                <Text color={textColorSecondary} fontSize="sm" maxW="720px">
                  Manage tokenized cards for faster booking checkout. Luxerra stores only card metadata and provider tokens.
                </Text>
              </Box>
            </Flex>

            <SimpleGrid columns={{ base: 1, sm: 3 }} gap="10px" w={{ base: "100%", lg: "auto" }}>
              {[
                { label: "Linked", value: state.cards.length },
                { label: "Default", value: state.cards.find((card) => card.isDefault)?.last4 || "None" },
                { label: "Mode", value: "Token" },
              ].map((item) => (
                <Box key={item.label} minW={{ lg: "112px" }} border="1px solid" borderColor={borderColor} borderRadius="18px" px="14px" py="11px" bg={panelBg}>
                  <Text color={textColorSecondary} fontSize="xs" fontWeight="700" textTransform="uppercase">
                    {item.label}
                  </Text>
                  <Text color={textColorPrimary} fontSize="lg" fontWeight="900" lineHeight="1.1">
                    {item.value}
                  </Text>
                </Box>
              ))}
            </SimpleGrid>
          </Flex>
        </Card>

        <Grid templateColumns={{ base: "1fr", xl: "minmax(0, 2.fr) minmax(420px, 0.98fr)" }} gap="20px" alignItems="start">
          <Card p="0" overflow="hidden">
            <Grid templateColumns={{ base: "1fr", lg: "minmax(320px, 0.9fr) minmax(0, 1fr)" }} minH={{ lg: "560px" }}>
              <Flex
                direction="column"
                justify="space-between"
                gap="26px"
                p={{ base: "20px", md: "28px" }}
                bg={heroBg}
                color="white"
                overflow="hidden"
              >
                <Box>
                  <Badge bg="whiteAlpha.200" color="white" borderRadius="full" px="10px" py="4px" mb="18px">
                    SECURE LINKING
                  </Badge>
                  <Text fontSize={{ base: "2xl", md: "3xl" }} fontWeight="900" lineHeight="1.05" maxW="360px">
                    Add a card without storing raw payment data.
                  </Text>
                  <Text color="whiteAlpha.700" fontSize="sm" mt="12px" maxW="360px">
                    The card number and CVV are used only in the browser flow. The server accepts a token, brand, last four digits, and expiry.
                  </Text>
                </Box>

                <Flex justify={{ base: "center", lg: "flex-start" }}>
                  <CreditCard
                    type="brand-dark"
                    company="Luxerra."
                    cardNumber={previewNumber}
                    cardHolder={previewHolder}
                    cardExpiration={getPreviewExpiration(form.expiry)}
                    width={previewCardWidth}
                  />
                </Flex>

                <SimpleGrid columns={3} gap="10px">
                  {[
                    { label: "PAN", value: "No store" },
                    { label: "CVV", value: "No send" },
                    { label: "DB", value: "Token" },
                  ].map((item) => (
                    <Box key={item.label} bg="whiteAlpha.100" border="1px solid" borderColor="whiteAlpha.200" borderRadius="16px" px="12px" py="10px">
                      <Text color="whiteAlpha.600" fontSize="10px" fontWeight="800" textTransform="uppercase">
                        {item.label}
                      </Text>
                      <Text color="white" fontSize="sm" fontWeight="900">
                        {item.value}
                      </Text>
                    </Box>
                  ))}
                </SimpleGrid>
              </Flex>

              <Box p={{ base: "20px", md: "28px" }} as="form" onSubmit={handleSubmit}>
                <Flex align="center" gap="12px" mb="22px">
                  <Flex w="46px" h="46px" borderRadius="16px" align="center" justify="center" bg={mutedSurface}>
                    <Icon as={MdLock} color={brandColor} boxSize="22px" />
                  </Flex>
                  <Box>
                    <Text color={textColorPrimary} fontWeight="900" fontSize="xl">
                      Card details
                    </Text>
                    <Text color={textColorSecondary} fontSize="sm">
                      Use a valid test card format for linking.
                    </Text>
                  </Box>
                </Flex>

                <VStack spacing="15px" align="stretch">
                  <FormControl>
                    <FormLabel color={textColorPrimary} fontWeight="800" fontSize="sm">
                      Card holder
                    </FormLabel>
                    <DashboardInput
                      value={form.holderName}
                      onChange={(event) => setForm((current) => ({ ...current, holderName: event.target.value }))}
                      placeholder="OLIVIA RHYE"
                      textTransform="uppercase"
                      autoComplete="cc-name"
                    />
                  </FormControl>

                  <FormControl>
                    <FormLabel color={textColorPrimary} fontWeight="800" fontSize="sm">
                      Card number
                    </FormLabel>
                    <InputGroup>
                      <DashboardInput
                        value={formatCardNumber(form.cardNumber)}
                        onChange={(event) =>
                          setForm((current) => ({
                            ...current,
                            cardNumber: normalizeCardNumber(event.target.value),
                          }))
                        }
                        placeholder="1234 1234 1234 1234"
                        inputMode="numeric"
                        autoComplete="cc-number"
                      />
                      <InputRightElement h="48px">
                        <Icon as={MdCreditCard} color={textColorSecondary} />
                      </InputRightElement>
                    </InputGroup>
                  </FormControl>

                  <SimpleGrid columns={{ base: 1, md: 2 }} gap="14px">
                    <FormControl>
                      <FormLabel color={textColorPrimary} fontWeight="800" fontSize="sm">
                        Expiry
                      </FormLabel>
                      <DashboardInput
                        value={form.expiry}
                        onChange={(event) =>
                          setForm((current) => ({
                            ...current,
                            expiry: formatExpiry(event.target.value),
                          }))
                        }
                        placeholder="06/28"
                        inputMode="numeric"
                        autoComplete="cc-exp"
                      />
                    </FormControl>

                    <FormControl>
                      <FormLabel color={textColorPrimary} fontWeight="800" fontSize="sm">
                        CVV
                      </FormLabel>
                      <DashboardInput
                        value={form.cvv}
                        onChange={(event) =>
                          setForm((current) => ({
                            ...current,
                            cvv: event.target.value.replace(/\D/g, "").slice(0, 4),
                          }))
                        }
                        placeholder={previewBrand === "amex" ? "1234" : "123"}
                        inputMode="numeric"
                        autoComplete="cc-csc"
                        type="password"
                      />
                    </FormControl>
                  </SimpleGrid>

                  <Box border="1px solid" borderColor={borderColor} borderRadius="18px" bg={panelBg} p="14px">
                    <VStack spacing="12px" align="stretch">
                      <DashboardCheckbox
                        isChecked={form.makeDefault}
                        onChange={(event) => setForm((current) => ({ ...current, makeDefault: event.target.checked }))}
                      >
                        <Text color={textColorPrimary} fontSize="sm" fontWeight="700">
                          Make this my default card
                        </Text>
                      </DashboardCheckbox>

                      <DashboardCheckbox
                        isChecked={form.consentAccepted}
                        onChange={(event) => setForm((current) => ({ ...current, consentAccepted: event.target.checked }))}
                      >
                        <Text color={textColorSecondary} fontSize="sm">
                          I agree to process card metadata for account payment methods.
                        </Text>
                      </DashboardCheckbox>
                    </VStack>
                  </Box>

                  <Button
                    type="submit"
                    variant="brand"
                    h="52px"
                    leftIcon={<Icon as={MdAddCard} />}
                    isLoading={isSubmitting}
                    loadingText="Linking card"
                  >
                    Add Card
                  </Button>
                </VStack>
              </Box>
            </Grid>
          </Card>

          <Card p={{ base: "18px", md: "22px" }}>
            <Flex align="center" justify="space-between" gap="14px" mb="18px">
              <Box>
                <Text color={textColorPrimary} fontWeight="900" fontSize="xl">
                  Saved cards
                </Text>
                <Text color={textColorSecondary} fontSize="sm">
                  Choose the card used by default during booking.
                </Text>
              </Box>
              <Flex w="46px" h="46px" borderRadius="16px" align="center" justify="center" bg={mutedSurface}>
                <Icon as={MdVerifiedUser} color={brandColor} boxSize="23px" />
              </Flex>
            </Flex>

            {state.status === "loading" ? (
              <Flex minH="360px" align="center" justify="center">
                <VStack spacing={4}>
                  <Spinner color={brandColor} thickness="4px" />
                  <Text color={textColorSecondary} fontWeight="600">
                    Loading cards...
                  </Text>
                </VStack>
              </Flex>
            ) : null}

            {state.status === "error" ? (
              <Box p="18px" borderRadius="18px" bg="red.500" color="white">
                <Text fontWeight="800">Could not load cards</Text>
                <Text fontSize="sm">{state.message}</Text>
              </Box>
            ) : null}

            {state.status === "success" && !state.cards.length ? (
              <Flex minH="360px" align="center" justify="center" textAlign="center" border="1px dashed" borderColor={borderColor} borderRadius="24px" bg={panelBg}>
                <VStack spacing="10px" maxW="320px">
                  <Icon as={MdCreditCard} color={brandColor} boxSize="42px" />
                  <Text color={textColorPrimary} fontWeight="800" fontSize="lg">
                    No linked cards yet
                  </Text>
                  <Text color={textColorSecondary} fontSize="sm">
                    Add your first card to use it during booking checkout.
                  </Text>
                </VStack>
              </Flex>
            ) : null}

            {state.status === "success" && state.cards.length ? (
              <VStack spacing="14px" align="stretch">
                {state.cards.map((card) => (
                  <Grid
                    key={card.id}
                    templateColumns={{ base: "1fr", md: "auto minmax(0, 1fr)" }}
                    gap={{ base: "14px", md: "18px" }}
                    p={{ base: "14px", md: "16px" }}
                    border="1px solid"
                    borderColor={borderColor}
                    borderRadius="24px"
                    bg={panelBg}
                    alignItems="center"
                  >
                    <Flex justify={{ base: "center", md: "flex-start" }}>
                      <CreditCard
                        type="brand-dark"
                        company="Luxerra."
                        cardNumber={`**** **** **** ${card.last4}`}
                        cardHolder={card.holderName}
                        cardExpiration={getCardExpiration(card)}
                        width={savedCardWidth}
                      />
                    </Flex>

                    <Flex direction="column" justify="space-between" gap="18px" minW="0" align="stretch">
                      <Box>
                        <HStack mb="12px" spacing="8px" flexWrap="wrap">
                          <Badge colorScheme="brand" borderRadius="full" px="10px">
                            {card.brand.toUpperCase()}
                          </Badge>
                          {card.isDefault ? (
                            <Badge colorScheme="green" borderRadius="full" px="10px">
                              Default
                            </Badge>
                          ) : null}
                          <Badge colorScheme="gray" borderRadius="full" px="10px">
                            Tokenized
                          </Badge>
                        </HStack>
                        <Text color={textColorPrimary} fontWeight="800" fontSize="lg">
                          {card.holderName}
                        </Text>
                        <Text color={textColorSecondary} fontSize="sm">
                          **** {card.last4} - expires {getCardExpiration(card)} - added {new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(new Date(card.createdAt))}
                        </Text>
                      </Box>

                      <Flex gap="10px" wrap="wrap">
                        <Button
                          size="sm"
                          variant={card.isDefault ? "brand" : "light"}
                          leftIcon={<Icon as={MdStar} />}
                          isDisabled={card.isDefault || actionCardId === card.id}
                          isLoading={actionCardId === card.id && !card.isDefault}
                          onClick={() => void handleSetDefault(card.id)}
                        >
                          {card.isDefault ? "Default Card" : "Make Default"}
                        </Button>
                        <Button
                          size="sm"
                          bg="rgba(238, 93, 80, 0.12)"
                          color="red.200"
                          _hover={{ bg: "rgba(238, 93, 80, 0.2)", color: "red.100" }}
                          leftIcon={<Icon as={MdDeleteOutline} />}
                          isLoading={actionCardId === card.id}
                          onClick={() => void handleDelete(card.id)}
                        >
                          Remove
                        </Button>
                      </Flex>
                    </Flex>
                  </Grid>
                ))}
              </VStack>
            ) : null}
          </Card>
        </Grid>
      </MotionFlex>
    </AnimatePresence>
  )
}
