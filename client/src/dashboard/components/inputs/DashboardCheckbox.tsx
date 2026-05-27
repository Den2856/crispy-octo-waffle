import {
  Checkbox,
  useColorModeValue,
  type CheckboxProps,
} from "@chakra-ui/react"

export type DashboardCheckboxProps = CheckboxProps

export default function DashboardCheckbox(props: DashboardCheckboxProps) {
  const textColor = useColorModeValue("secondaryGray.900", "white")
  const borderColor = useColorModeValue("secondaryGray.400", "whiteAlpha.300")

  return (
    <Checkbox
      color={textColor}
      colorScheme="brandScheme"
      fontWeight="800"
      sx={{
        ".chakra-checkbox__control": {
          borderRadius: "8px",
          borderColor,
          width: "20px",
          height: "20px",
        },
        ".chakra-checkbox__label": {
          marginStart: "10px",
        },
      }}
      {...props}
    />
  )
}
