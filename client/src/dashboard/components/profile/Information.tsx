import { Box, Text, useColorModeValue } from "@chakra-ui/react"
import Card from "../Card"

type InformationProps = {
  title: string
  value: number | string
} & Record<string, unknown>

export default function Information(props: InformationProps) {
  const { title, value, ...rest } = props
  const textColorPrimary = useColorModeValue("secondaryGray.900", "white")
  const textColorSecondary = "gray.400"
  const bg = useColorModeValue("white", "navy.700")

  return (
    <Card bg={bg} px="18px" py="16px" {...rest}>
      <Box>
        <Text fontWeight="500" color={textColorSecondary} fontSize="sm">
          {title}
        </Text>
        <Text color={textColorPrimary} fontWeight="500" fontSize="md">
          {value}
        </Text>
      </Box>
    </Card>
  )
}
