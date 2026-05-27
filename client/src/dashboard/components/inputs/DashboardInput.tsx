import {
  Input,
  useColorModeValue,
  type InputProps,
} from "@chakra-ui/react"
import { forwardRef } from "react"

export type DashboardInputProps = InputProps

const DashboardInput = forwardRef<HTMLInputElement, DashboardInputProps>((props, ref) => {
  const bg = useColorModeValue("secondaryGray.300", "navy.700")
  const borderColor = useColorModeValue("secondaryGray.200", "whiteAlpha.100")
  const hoverBg = useColorModeValue("secondaryGray.400", "whiteAlpha.200")
  const textColor = useColorModeValue("secondaryGray.900", "white")
  const placeholderColor = useColorModeValue("secondaryGray.600", "secondaryGray.400")

  return (
    <Input
      h={props.size === "sm" ? "38px" : "48px"}
      px="16px"
      borderRadius="16px"
      border="1px solid"
      borderColor={borderColor}
      bg={bg}
      color={textColor}
      fontWeight="700"
      boxShadow="none"
      _placeholder={{ color: placeholderColor, fontWeight: "600" }}
      _hover={{ bg: hoverBg, borderColor }}
      _focusVisible={{
        borderColor: "brand.400",
        boxShadow: "0 0 0 1px var(--chakra-colors-brand-400)",
      }}
      ref={ref}
      {...props}
    />
  )
})

DashboardInput.displayName = "DashboardInput"

export default DashboardInput
