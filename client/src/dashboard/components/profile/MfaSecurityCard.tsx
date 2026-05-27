import { Box, Button, Flex, Text, useColorModeValue } from "@chakra-ui/react"
import type { ChangeEvent, KeyboardEvent } from "react"
import { useRef, useState } from "react"
import { MdShield, MdVerifiedUser } from "react-icons/md"
import { useAuth } from "../../../context/Auth"
import Card from "../Card"
import { DashboardInput, DashboardSwitchField } from "../inputs"

type MfaSecurityCardProps = Record<string, unknown>

type DisableStep = "idle" | "awaiting-code"

const OTP_LENGTH = 6

export default function MfaSecurityCard(props: MfaSecurityCardProps) {
  const { user, enableMfa, requestDisableMfa, confirmDisableMfa } = useAuth()
  const [disableStep, setDisableStep] = useState<DisableStep>("idle")
  const [code, setCode] = useState("")
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const codeInputRef = useRef<HTMLInputElement>(null)

  const isEnabled = user?.mfaEnabled ?? false

  const textColorPrimary = useColorModeValue("secondaryGray.900", "white")
  const textColorSecondary = "gray.400"
  const headerIconColor = useColorModeValue("brand.500", "brand.400")
  const disabledIconColor = useColorModeValue("secondaryGray.600", "gray.400")
  const activeBorderColor = useColorModeValue("brand.400", "brand.400")
  const inactiveBorderColor = useColorModeValue("secondaryGray.200", "whiteAlpha.200")
  const activeBg = useColorModeValue("brand.100", "navy.800")
  const inactiveBg = useColorModeValue("secondaryGray.100", "navy.700")
  const otpBg = useColorModeValue("white", "navy.700")
  const otpBorder = useColorModeValue("secondaryGray.200", "whiteAlpha.200")

  async function handleToggle(_event: ChangeEvent<HTMLInputElement>) {
    setError("")
    if (!isEnabled) {
      setIsLoading(true)
      try {
        await enableMfa()
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to enable 2FA.")
      } finally {
        setIsLoading(false)
      }
    } else {
      setIsLoading(true)
      try {
        await requestDisableMfa()
        setDisableStep("awaiting-code")
        setCode("")
        setTimeout(() => codeInputRef.current?.focus(), 100)
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to send code.")
      } finally {
        setIsLoading(false)
      }
    }
  }

  async function handleConfirmDisable() {
    if (code.length < OTP_LENGTH) return
    setError("")
    setIsLoading(true)
    try {
      await confirmDisableMfa(code)
      setDisableStep("idle")
      setCode("")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid or expired code.")
      setCode("")
      codeInputRef.current?.focus()
    } finally {
      setIsLoading(false)
    }
  }

  function handleCodeKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      void handleConfirmDisable()
    }
  }

  function handleCancel() {
    setDisableStep("idle")
    setCode("")
    setError("")
  }

  return (
    <Card p={{ base: "18px", md: "20px" }} {...props}>
      <Flex align="center" gap="10px" mb="4px">
        <Box color={isEnabled ? headerIconColor : textColorSecondary}>
          <MdShield size={22} />
        </Box>
        <Text color={textColorPrimary} fontWeight="bold" fontSize="2xl">
          Two-Factor Authentication
        </Text>
      </Flex>

      <Text color={textColorSecondary} fontSize="md" mb="24px">
        Add an extra layer of security. When enabled, a one-time code will be sent to your email
        each time you sign in.
      </Text>

      <Flex
        align="center"
        gap="12px"
        p="14px 16px"
        borderRadius="16px"
        border="1px solid"
        borderColor={isEnabled ? activeBorderColor : inactiveBorderColor}
        bg={isEnabled ? activeBg : inactiveBg}
        mb="20px"
      >
        <Box color={isEnabled ? headerIconColor : disabledIconColor} flexShrink={0}>
          <MdVerifiedUser size={20} />
        </Box>
        <Box>
          <Text color={textColorPrimary} fontWeight="600" fontSize="sm">
            {isEnabled ? "2FA is Active" : "2FA is Disabled"}
          </Text>
          <Text color={textColorSecondary} fontSize="xs" mt="1px">
            {isEnabled
              ? "Your account is protected with email verification on each login"
              : "Enable to require an email code every time you sign in"}
          </Text>
        </Box>
      </Flex>

      <DashboardSwitchField
        id="mfa-toggle"
        label={isEnabled ? "Disable Two-Factor Authentication" : "Enable Two-Factor Authentication"}
        desc={
          isEnabled
            ? "A verification code will be sent to your email to confirm"
            : "You will receive a 6-digit code by email on each login"
        }
        reversed
        fontSize="sm"
        isChecked={isEnabled}
        onChange={handleToggle}
        mb={disableStep === "awaiting-code" ? "20px" : "0"}
      />

      {disableStep === "awaiting-code" && (
        <Box
          p="16px"
          borderRadius="16px"
          border="1px solid"
          borderColor={otpBorder}
          bg={otpBg}
        >
          <Text color={textColorPrimary} fontWeight="600" fontSize="sm" mb="4px">
            Enter the code sent to your email
          </Text>
          <Text color={textColorSecondary} fontSize="xs" mb="12px">
            Check your inbox for a 6-digit confirmation code.
          </Text>
          <Flex gap="10px" align="center">
            <DashboardInput
              ref={codeInputRef}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, OTP_LENGTH))}
              onKeyDown={handleCodeKeyDown}
              placeholder="000000"
              maxLength={OTP_LENGTH}
              inputMode="numeric"
              size="sm"
              borderRadius="10px"
              borderColor={otpBorder}
              _focus={{ borderColor: "brand.500" }}
              fontFamily="mono"
              letterSpacing="0.2em"
              fontSize="md"
              w="120px"
              flexShrink={0}
            />
            <Button
              size="sm"
              colorScheme="red"
              borderRadius="10px"
              isLoading={isLoading}
              isDisabled={code.length < OTP_LENGTH}
              onClick={() => void handleConfirmDisable()}
            >
              Confirm
            </Button>
            <Button
              size="sm"
              variant="ghost"
              borderRadius="10px"
              isDisabled={isLoading}
              onClick={handleCancel}
            >
              Cancel
            </Button>
          </Flex>
        </Box>
      )}

      {error && (
        <Text color="red.400" fontSize="sm" mt="12px">
          {error}
        </Text>
      )}
    </Card>
  )
}
