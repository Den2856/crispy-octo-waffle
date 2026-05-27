import { Box, Flex, FormLabel, Switch, Text, useColorModeValue, type BoxProps } from "@chakra-ui/react"
import type { ChangeEvent } from "react"

type DashboardSwitchFieldProps = BoxProps & {
  id: string
  label?: string
  isChecked?: boolean
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void
  desc?: string
  textWidth?: string | number
  reversed?: boolean
  fontSize?: string
}

export default function DashboardSwitchField(props: DashboardSwitchFieldProps) {
  const { id, label, isChecked, onChange, desc, textWidth, reversed, fontSize, ...rest } = props
  const textColorPrimary = useColorModeValue("secondaryGray.900", "white")
  const isControlled = typeof isChecked === "boolean"

  const switchControl = (
    <Switch
      id={id}
      variant="main"
      colorScheme="brandScheme"
      size="md"
      {...(isControlled ? { isChecked } : {})}
      {...(onChange ? { onChange } : {})}
    />
  )

  return (
    <Box w="100%" fontWeight="500" {...rest}>
      {reversed ? (
        <Flex align="center" borderRadius="16px">
          {switchControl}
          <FormLabel
            ms="15px"
            htmlFor={id}
            _hover={{ cursor: "pointer" }}
            flexDirection="column"
            mb="0px"
            maxW={textWidth || "75%"}
          >
            <Text color={textColorPrimary} fontSize="md" fontWeight="500">
              {label}
            </Text>
            <Text color="secondaryGray.600" fontSize={fontSize || "md"}>
              {desc}
            </Text>
          </FormLabel>
        </Flex>
      ) : (
        <Flex justify="space-between" align="center" borderRadius="16px">
          <FormLabel htmlFor={id} _hover={{ cursor: "pointer" }} flexDirection="column" maxW={textWidth || "75%"}>
            <Text color={textColorPrimary} fontSize="md" fontWeight="500">
              {label}
            </Text>
            <Text color="secondaryGray.600" fontSize={fontSize || "md"}>
              {desc}
            </Text>
          </FormLabel>
          {switchControl}
        </Flex>
      )}
    </Box>
  )
}

export type { DashboardSwitchFieldProps }
