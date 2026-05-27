import {
  NumberInput,
  NumberInputField,
  useColorModeValue,
  type NumberInputProps,
} from "@chakra-ui/react"

export type DashboardNumberInputProps = NumberInputProps & {
  placeholder?: string
}

export default function DashboardNumberInput({ placeholder, ...props }: DashboardNumberInputProps) {
  const bg = useColorModeValue("secondaryGray.300", "navy.700")
  const borderColor = useColorModeValue("secondaryGray.200", "whiteAlpha.100")
  const hoverBg = useColorModeValue("secondaryGray.400", "whiteAlpha.200")
  const textColor = useColorModeValue("secondaryGray.900", "white")
  const placeholderColor = useColorModeValue("secondaryGray.600", "secondaryGray.400")

  return (
    <NumberInput min={0} {...props}>
      <NumberInputField
        h="48px"
        px="16px"
        borderRadius="16px"
        border="1px solid"
        borderColor={borderColor}
        bg={bg}
        color={textColor}
        fontWeight="700"
        boxShadow="none"
        placeholder={placeholder}
        _placeholder={{ color: placeholderColor, fontWeight: "600" }}
        _hover={{ bg: hoverBg, borderColor }}
        _focusVisible={{
          borderColor: "brand.400",
          boxShadow: "0 0 0 1px var(--chakra-colors-brand-400)",
        }}
      />
    </NumberInput>
  )
}
