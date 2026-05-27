import { Flex, Text, useColorModeValue } from "@chakra-ui/react"
import { useState } from "react"
import Card from "../Card"
import { DashboardSwitchField } from "../inputs"

type NotificationsProps = Record<string, unknown>

const notificationItems = [
  "Booking update notifications",
  "Vehicle availability notifications",
  "Concierge follow-up notifications",
  "Payment reminder notifications",
  "New collection launch notifications",
  "Company news notifications",
  "Priority event invitations",
  "Email me when a request is confirmed",
]

export default function Notifications(props: NotificationsProps) {
  const textColorPrimary = useColorModeValue("secondaryGray.900", "white")
  const [items, setItems] = useState<Record<string, boolean>>(
    Object.fromEntries(notificationItems.map((label, index) => [label, index === 0])),
  )

  return (
    <Card p={{ base: "18px", md: "20px" }} {...props}>
      <Flex align="center" w="100%" justify="space-between" mb="22px">
        <Text color={textColorPrimary} fontWeight="bold" fontSize="2xl">
          Notifications
        </Text>
      </Flex>
      {notificationItems.map((label, index) => (
        <DashboardSwitchField
          key={label}
          isChecked={items[label]}
          onChange={(event) => {
            const nextChecked = (event.currentTarget as HTMLInputElement).checked
            setItems((current) => ({
              ...current,
              [label]: nextChecked,
            }))
          }}
          reversed
          fontSize="sm"
          mb={index === notificationItems.length - 1 ? "0px" : "16px"}
          id={`notification-${index + 1}`}
          label={label}
        />
      ))}
    </Card>
  )
}
