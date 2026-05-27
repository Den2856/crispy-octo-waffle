import {
  Textarea,
  useColorModeValue,
  type TextareaProps,
} from "@chakra-ui/react"

export type DashboardTextareaProps = TextareaProps

export default function DashboardTextarea(props: DashboardTextareaProps) {
  const bg = useColorModeValue("secondaryGray.300", "navy.700")
  const borderColor = useColorModeValue("secondaryGray.200", "whiteAlpha.100")
  const hoverBg = useColorModeValue("secondaryGray.400", "whiteAlpha.200")
  const textColor = useColorModeValue("secondaryGray.900", "white")
  const placeholderColor = useColorModeValue("secondaryGray.600", "secondaryGray.400")

  return (
    <Textarea
      minH="96px"
      px="16px"
      py="13px"
      borderRadius="16px"
      border="1px solid"
      borderColor={borderColor}
      bg={bg}
      color={textColor}
      fontWeight="700"
      boxShadow="none"
      resize="vertical"
      _placeholder={{ color: placeholderColor, fontWeight: "600" }}
      _hover={{ bg: hoverBg, borderColor }}
      _focusVisible={{
        borderColor: "brand.400",
        boxShadow: "0 0 0 1px var(--chakra-colors-brand-400)",
      }}
      {...props}
    />
  )
}
