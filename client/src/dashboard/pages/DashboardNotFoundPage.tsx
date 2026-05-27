import { Box, Button, Flex, Img, Text, useColorModeValue } from "@chakra-ui/react"
import { Link as RouterLink } from "react-router-dom"

type DashboardNotFoundPageProps = {
  homePath?: string
  homeLabel?: string
  description?: string
}

export default function DashboardNotFoundPage({ homePath = "/dashboard/profile", homeLabel = "Return to dashboard home", description, }: DashboardNotFoundPageProps) {
  
  const titleColor = useColorModeValue("navy.700", "white")
  const textColor = useColorModeValue("secondaryGray.600", "secondaryGray.400")
  const resolvedDescription =
    description ||
    (homePath.includes("/admin/")
      ? "Maybe it's best you start back at your admin dashboard home and continue from a valid admin workspace."
      : "Maybe it's best you start back at your dashboard home and continue from a valid page.")

  return (
    <Flex minH={{ base: "60vh", xl: "calc(100vh - 180px)" }} align="center" justify="center" px={{ base: "8px", md: "16px" }}>
      <Flex direction="column" align="center" textAlign="center" maxW="760px">

        <Box position="relative" mb="20px" lineHeight="0.82">
          <Img src="/404.png" />
        </Box>

        <Text color={titleColor} fontWeight="900" fontSize={{ base: "3xl", md: "5xl" }} lineHeight={{ base: "1.08", md: "1" }} mb="16px">
          Ah, dang. We didn&apos;t find that page.
        </Text>

        <Text color={textColor} fontSize={{ base: "md", md: "lg" }} maxW="620px" mb="28px">
          {resolvedDescription}
        </Text>

        <Button
          as={RouterLink}
          to={homePath}
          variant="light"
          px="28px"
          h="54px"
          borderRadius="999px"
        >
          {homeLabel}
        </Button>
      </Flex>
    </Flex>
  )
}
