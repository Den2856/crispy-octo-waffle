import { Avatar, Box, Button, Flex, Text, useColorModeValue } from "@chakra-ui/react"
import Card from "../Card"

type BannerStat = {
  label: string
  value: number | string
}

type ProfileBannerProps = {
  banner: string
  avatar?: string
  name: string
  job: string
  stats: BannerStat[]
  isAvatarEditorOpen?: boolean
  onAvatarEditorToggle?: () => void
} & Record<string, unknown>

export default function ProfileBanner(props: ProfileBannerProps) {
  const { banner, avatar, name, job, stats, isAvatarEditorOpen, onAvatarEditorToggle, ...rest } = props
  const textColorPrimary = useColorModeValue("secondaryGray.900", "white")
  const textColorSecondary = "gray.400"
  const borderColor = useColorModeValue("white !important", "#111C44 !important")

  return (
    <Card p={{ base: "18px", md: "20px" }} mb={{ base: "0px", lg: "16px" }} alignItems="center" h="100%" {...rest}>
      <Box bg={`url(${banner})`} bgSize="cover" bgPosition="center" borderRadius="16px" h="131px" w="100%" />
      <Avatar
        mx="auto"
        name={name}
        src={avatar || undefined}
        h="87px"
        w="87px"
        mt="-43px"
        border="4px solid"
        borderColor={borderColor}
        bg="brand.500"
      />
      <Text color={textColorPrimary} fontWeight="bold" fontSize="xl" mt="8px">
        {name}
      </Text>
      <Text color={textColorSecondary} fontSize="sm">
        {job}
      </Text>
      <Button mt="14px" variant="light" fontWeight="600" onClick={onAvatarEditorToggle}>
        {isAvatarEditorOpen ? "Hide Avatar Editor" : "Change Avatar"}
      </Button>
      <Flex w="max-content" mx="auto" mt={{ base: "22px", lg: "auto" }} pt={{ lg: "24px" }} wrap={{ base: "wrap", md: "nowrap" }} justify="center" rowGap="14px">
        {stats.map((stat, index) => (
          <Flex
            key={stat.label}
            mx="auto"
            me={{ base: index === stats.length - 1 ? "0px" : "20px", md: index === stats.length - 1 ? "0px" : "44px" }}
            alignItems="center"
            flexDirection="column"
          >
            <Text color={textColorPrimary} fontSize="2xl" fontWeight="700">
              {stat.value}
            </Text>
            <Text color={textColorSecondary} fontSize="sm" fontWeight="400">
              {stat.label}
            </Text>
          </Flex>
        ))}
      </Flex>
    </Card>
  )
}
