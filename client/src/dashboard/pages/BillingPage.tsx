import {
  Box,
  Button,
  Flex,
  Grid,
  Icon,
  Spinner,
  Text,
  useColorModeValue,
  Progress,
  VStack,
  HStack,
  SimpleGrid,
  Badge,
} from "@chakra-ui/react"
import { useEffect, useMemo, useState } from "react"
import { Link as RouterLink } from "react-router-dom"
import { motion, AnimatePresence } from "framer-motion"
import {
  MdArrowForward,
  MdDirectionsCar,
  MdKeyboardArrowRight,
  MdLocalOffer,
  MdStar,
  MdAccountBalanceWallet,
  MdVerifiedUser,
} from "react-icons/md"
import { getLoyaltyBilling } from "../../api/bookings"
import type { LoyaltyBillingData } from "../../types/booking"
import Card from "../components/Card"
import { formatBookingDateRange } from "../utils/bookings"
import { formatDiscountRate, formatUsd, getLoyaltyCardTheme } from "../utils/loyalty"
import { useAuth } from "@/context/Auth"

const MotionBox = motion(Box)
const MotionFlex = motion(Flex)

type BillingState = {
  status: "loading" | "success" | "error"
  data: LoyaltyBillingData | null
  message: string
}

function formatShortDate(value: string | null) {
  if (!value) {
    return "--/--"
  }

  const date = new Date(value)
  const month = `${date.getMonth() + 1}`.padStart(2, "0")
  const year = `${date.getFullYear()}`.slice(-2)
  return `${month}/${year}`
}

function formatLongDate(value: string | null) {
  if (!value) {
    return "Unlocks after your first paid booking"
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value))
}

export default function BillingPage() {
  const [state, setState] = useState<BillingState>({
    status: "loading",
    data: null,
    message: "",
  })

  const { user } = useAuth()
  const isAdmin = user?.role === "admin"

  const textColorPrimary = useColorModeValue("secondaryGray.900", "white")
  const textColorSecondary = useColorModeValue("secondaryGray.600", "secondaryGray.400")
  const borderColor = useColorModeValue("secondaryGray.200", "whiteAlpha.100")
  const mutedSurface = useColorModeValue("secondaryGray.300", "whiteAlpha.50")
  const brandColor = "brand.400"

  useEffect(() => {
    const controller = new AbortController()

    setState({
      status: "loading",
      data: null,
      message: "",
    })

    void getLoyaltyBilling(controller.signal)
      .then((data) => {
        setState({
          status: "success",
          data,
          message: "",
        })
      })
      .catch((error) => {
        if (controller.signal.aborted) {
          return
        }

        setState({
          status: "error",
          data: null,
          message: error instanceof Error ? error.message : "Failed to load billing data.",
        })
      })

    return () => controller.abort()
  }, [])

  const cardTheme = useMemo(
    () => getLoyaltyCardTheme(state.data?.loyaltyTier ?? "none"),
    [state.data?.loyaltyTier],
  )

  if (state.status === "loading") {
    return (
      <Flex minH="60vh" align="center" justify="center">
        <VStack spacing={4}>
          <Spinner color={brandColor} thickness="4px" speed="0.65s" size="xl" />
          <Text color={textColorSecondary} fontWeight="500">Loading your luxury experience...</Text>
        </VStack>
      </Flex>
    )
  }

  if (!state.data || state.status === "error") {
    return (
      <MotionBox
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Card p="32px" textAlign="center">
          <Icon as={MdAccountBalanceWallet} color="red.400" boxSize="64px" mb="16px" />
          <Text color={textColorPrimary} fontWeight="800" fontSize="3xl" mb="8px">
            Billing & Loyalty
          </Text>
          <Text color={textColorSecondary} mb="24px">
            {state.message || "We couldn't retrieve your billing profile at this time."}
          </Text>
          <Button onClick={() => window.location.reload()} variant="brand">Retry Loading</Button>
        </Card>
      </MotionBox>
    )
  }

  const data = state.data

  return (
    <AnimatePresence>
      <MotionFlex
        direction="column"
        gap="24px"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, staggerChildren: 0.1 }}
      >
        <Flex justify="space-between" align="center">
          <Card p={{ base: "18px", md: "22px" }}>
            <Text color={textColorPrimary} fontWeight="800" fontSize="2xl" mb="8px">
              Loyalty
            </Text>
            <Text color={textColorSecondary} maxW="860px">
              {isAdmin
                ? "As an admin, you can view and manage all loyalty billing profiles here. Use the insights from our loyalty program to enhance customer engagement and retention."
                : "Welcome to your loyalty dashboard. Here you can track your membership status, view your rewards, and see how close you are to the next tier of benefits. Start booking to unlock exclusive perks and savings!"}
            </Text>
          </Card>
        </Flex>

        <Grid templateColumns={{ base: "1fr", xl: "1.2fr 1fr" }} gap="24px" alignItems="start">
          <VStack spacing="24px" align="stretch">
            <MotionBox
              whileHover={{ scale: 1.01 }}
              transition={{ duration: 0.3 }}
            >
              <Card p={{ base: "20px", md: "28px" }} overflow="hidden" position="relative">
                <Box
                  position="relative"
                  borderRadius="24px"
                  bg={cardTheme.gradient}
                  minH={{ base: "220px", md: "260px" }}
                  p={{ base: "24px", md: "32px" }}
                  color="white"
                  boxShadow="0 20px 40px rgba(0,0,0,0.2)"
                  overflow="hidden"
                >
                  <Box
                    position="absolute"
                    top="-50px"
                    right="-50px"
                    w="200px"
                    h="200px"
                    borderRadius="full"
                    bg="rgba(255,255,255,0.1)"
                    filter="blur(30px)"
                  />
                  <Box
                    position="absolute"
                    bottom="-80px"
                    left="-20px"
                    w="250px"
                    h="250px"
                    borderRadius="full"
                    bg="rgba(255,255,255,0.05)"
                    filter="blur(40px)"
                  />

                  <Flex direction="column" h="100%" position="relative" zIndex={1}>
                    <Flex justify="space-between" align="flex-start">
                      <Box>
                        <HStack spacing={2}>
                          <Icon as={MdVerifiedUser} boxSize="20px" color="whiteAlpha.800" />
                          <Text fontWeight="900" fontSize="2xl" textTransform="uppercase" letterSpacing="0.05em">
                            {data.loyaltyLabel}
                          </Text>
                        </HStack>
                        <Text mt="4px" color="whiteAlpha.700" fontSize="xs" fontWeight="500">
                          PREMIUM LOYALTY PROGRAM
                        </Text>
                      </Box>
                      <Box
                        px="14px"
                        py="6px"
                        borderRadius="full"
                        bg="rgba(255,255,255,0.15)"
                        backdropFilter="blur(10px)"
                        border="1px solid rgba(255,255,255,0.2)"
                      >
                        <Text fontSize="sm" fontWeight="800">
                          {formatDiscountRate(data.discountRate)} OFF
                        </Text>
                      </Box>
                    </Flex>

                    <Box mt="auto">
                      <Text fontSize={{ base: "xl", md: "2xl" }} fontWeight="700" letterSpacing="0.25em" mb="24px">
                        {data.cardNumber}
                      </Text>

                      <Grid templateColumns="repeat(3, 1fr)" gap={4}>
                        <VStack align="start" spacing={0}>
                          <Text fontSize="10px" textTransform="uppercase" color="whiteAlpha.600" fontWeight="bold">
                            CARD HOLDER
                          </Text>
                          <Text fontWeight="700" fontSize="sm" noOfLines={1}>
                            {data.memberName.toUpperCase()}
                          </Text>
                        </VStack>
                        <VStack align="start" spacing={0}>
                          <Text fontSize="10px" textTransform="uppercase" color="whiteAlpha.600" fontWeight="bold">
                            VALID THRU
                          </Text>
                          <Text fontWeight="700" fontSize="sm">
                            {formatShortDate(data.renewalDate)}
                          </Text>
                        </VStack>
                        <VStack align="start" spacing={0}>
                          <Text fontSize="10px" textTransform="uppercase" color="whiteAlpha.600" fontWeight="bold">
                            TIER STATUS
                          </Text>
                          <Badge bg="whiteAlpha.200" color="white" border="1px solid whiteAlpha.300" size="sm">
                            {data.cardStatus === "active" ? "ACTIVE" : "INACTIVE"}
                          </Badge>
                        </VStack>
                      </Grid>
                    </Box>
                  </Flex>
                </Box>

                <Box mt="24px">
                  <Text color={textColorPrimary} fontWeight="700" mb="8px" fontSize="lg">
                    Membership Benefits
                  </Text>
                  <Text color={textColorSecondary} fontSize="sm" lineHeight="1.6">
                    {data.memberSince
                      ? `Privileged member since ${formatLongDate(data.memberSince)}. Your current benefits are locked until the next review cycle on ${formatLongDate(data.renewalDate)}.`
                      : "Elevate your journey. Your loyalty benefits will activate immediately after your first completed booking."}
                  </Text>
                </Box>
              </Card>
            </MotionBox>



            <Card p="0" overflow="hidden" bg={cardTheme.gradient}>
              <Box p="24px" color="white">
                <Flex justify="space-between" align="center" mb="20px">
                  <Box>
                    <Text color="whiteAlpha.700" fontSize="xs" fontWeight="bold" textTransform="uppercase" letterSpacing="0.1em">
                      Total Rewards Earned
                    </Text>
                    <Text fontWeight="900" fontSize={{ base: "4xl", md: "5xl" }} lineHeight="1">
                      {formatUsd(data.totalSavedUsd)}
                    </Text>
                  </Box>
                  <Box
                    p="12px"
                    borderRadius="16px"
                    bg="rgba(255,255,255,0.1)"
                    backdropFilter="blur(10px)"
                    border="1px solid rgba(255,255,255,0.2)"
                  >
                    <Icon as={MdLocalOffer} boxSize="24px" />
                  </Box>
                </Flex>

                <VStack spacing="12px" align="stretch">
                  <Text fontSize="sm" fontWeight="700" color="whiteAlpha.900">Recent Savings</Text>
                  {data.recentSavings.length ? (
                    data.recentSavings.slice(0, 3).map((item) => (
                      <Flex
                        key={item.id}
                        align="center"
                        justify="space-between"
                        p="12px"
                        borderRadius="16px"
                        bg="rgba(255,255,255,0.08)"
                        _hover={{ bg: "rgba(255,255,255,0.12)" }}
                        transition="background 0.2s"
                      >
                        <Box minW="0">
                          <Text fontWeight="700" fontSize="sm" noOfLines={1}>
                            {item.vehicleName}
                          </Text>
                          <Text color="whiteAlpha.700" fontSize="xs">
                            {formatBookingDateRange(item.pickupDate, item.dropoffDate)}
                          </Text>
                        </Box>
                        <Text fontWeight="800" fontSize="sm">
                          +{formatUsd(item.savedUsd)}
                        </Text>
                      </Flex>
                    ))
                  ) : (
                    <Text color="whiteAlpha.600" fontSize="xs" py="10px">
                      Start booking to see your rewards history here.
                    </Text>
                  )}
                </VStack>
              </Box>
            </Card>
          </VStack>

          <VStack spacing="24px" align="stretch">
            <Card p="24px">
              <Text color={textColorPrimary} fontWeight="800" fontSize="xl" mb="16px">
                Tier Progression
              </Text>

              <SimpleGrid columns={3} gap="12px" mb="24px">
                {[
                  { label: "Bookings", value: data.orderCount, icon: MdDirectionsCar },
                  { label: "Spent", value: formatUsd(data.totalSpentUsd), icon: MdAccountBalanceWallet },
                  { label: "Benefit", value: formatDiscountRate(data.discountRate), icon: MdLocalOffer },
                ].map((item) => (
                  <VStack key={item.label} bg={mutedSurface} borderRadius="16px" p="12px" align="start" spacing={1}>
                    <Icon as={item.icon} color={brandColor} boxSize="14px" />
                    <Text color={textColorSecondary} fontSize="10px" fontWeight="bold" textTransform="uppercase">
                      {item.label}
                    </Text>
                    <Text color={textColorPrimary} fontWeight="800" fontSize="md">
                      {item.value}
                    </Text>
                  </VStack>
                ))}
              </SimpleGrid>

              <Box mb="24px">
                <Flex justify="space-between" align="center" mb="10px">
                  <Text color={textColorPrimary} fontWeight="700" fontSize="sm">
                    {data.nextTier.label
                      ? `Progress to ${data.nextTier.label}`
                      : "Maximum Tier Reached"}
                  </Text>
                  <Text color={brandColor} fontWeight="800" fontSize="sm">
                    {data.nextTier.progressPercent}%
                  </Text>
                </Flex>
                <Progress
                  value={data.nextTier.progressPercent}
                  size="sm"
                  borderRadius="full"
                  colorScheme="brand"
                  bg={mutedSurface}
                />
                {data.nextTier.label && (
                  <Text color={textColorSecondary} fontSize="xs" mt="8px">
                    Spend {formatUsd(data.nextTier.remainingSpentUsd)} more to upgrade.
                  </Text>
                )}
              </Box>

              <VStack spacing="12px" align="stretch">
                {data.programTiers.map((tier) => {
                  const tierTheme = getLoyaltyCardTheme(tier.tier)
                  return (
                    <Box
                      key={tier.tier}
                      border="1px solid"
                      borderColor={tier.isCurrent ? tierTheme.accent : borderColor}
                      borderRadius="20px"
                      p="12px"
                      bg={tier.isCurrent ? `${tierTheme.accent}05` : "transparent"}
                      position="relative"
                      overflow="hidden"
                    >
                      {tier.isCurrent && (
                        <Box position="absolute" left="0" top="0" bottom="0" w="4px" bg={tierTheme.accent} />
                      )}
                      <Flex justify="space-between" align="center">
                        <HStack spacing={3}>
                          <Flex
                            w="32px"
                            h="32px"
                            borderRadius="10px"
                            bg={tierTheme.gradient}
                            align="center"
                            justify="center"
                          >
                            <Icon as={MdStar} color="white" boxSize="16px" />
                          </Flex>
                          <Box>
                            <Text color={textColorPrimary} fontWeight="700" fontSize="sm">
                              {tier.label}
                            </Text>
                            <Text color={textColorSecondary} fontSize="10px">
                              Starts at {formatUsd(tier.minSpentUsd)}
                            </Text>
                          </Box>
                        </HStack>
                        <HStack spacing={4}>
                          <Text color={brandColor} fontWeight="800" fontSize="sm">
                            {formatDiscountRate(tier.discountRate)}
                          </Text>
                          <Icon as={MdKeyboardArrowRight} color={textColorSecondary} />
                        </HStack>
                      </Flex>
                    </Box>
                  )
                })}
              </VStack>

              <Button
                mt="24px"
                as={RouterLink}
                to="/booking"
                variant="brand"
                w="full"
                h="50px"
                rightIcon={<Icon as={MdArrowForward} />}
                boxShadow="0 10px 20px rgba(0,0,0,0.1)"
              >
                Book Your Next Experience
              </Button>
            </Card>
          </VStack>
        </Grid>
      </MotionFlex>
    </AnimatePresence>
  )
}
