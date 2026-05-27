import { SimpleGrid, Text, useColorModeValue } from "@chakra-ui/react"
import type { AuthUser } from "../../../types/auth"
import Card from "../Card"
import Information from "./Information"

type GeneralProps = {
  user: AuthUser | null
  loyaltyLabel: string
} & Record<string, unknown>

export default function General(props: GeneralProps) {
  const { user, loyaltyLabel, ...rest } = props
  const textColorPrimary = useColorModeValue("secondaryGray.900", "white")
  const textColorSecondary = "gray.400"
  const cardShadow = useColorModeValue("0px 18px 40px rgba(112, 144, 176, 0.12)", "unset")

  const informationItems = [
    { title: "Email", value: user?.email || "member@luxerra.com" },
    { title: "Phone", value: user?.phone || "—" },
    { title: "Membership", value: loyaltyLabel },
    { title: "Languages", value: "English, Russian" },
    { title: "Organization", value: "Luxerra Concierge" },
    { title: "Status", value: "Priority Member" },
  ]

  return (
    <Card p={{ base: "18px", md: "20px" }} mb={{ base: "0px", "2xl": "16px" }} {...rest}>
      <Text color={textColorPrimary} fontWeight="bold" fontSize="2xl" mb="6px">
        General Information
      </Text>
      <Text color={textColorSecondary} fontSize="md" me="12px" mb="24px">
        Keep your membership details, preferred contact information, and concierge profile aligned in one place so the
        Luxerra team can move faster on every request.
      </Text>
      <SimpleGrid columns={{ base: 1, md: 2 }} gap="14px">
        {informationItems.map((item) => (
          <Information key={item.title} boxShadow={cardShadow} title={item.title} value={item.value} />
        ))}
      </SimpleGrid>
    </Card>
  )
}
