import { Flex, Icon, Menu, MenuButton, MenuItem, MenuList, Text, useColorModeValue, } from "@chakra-ui/react"
import { MdOutlineCardTravel, MdOutlineLightbulb, MdOutlineMoreHoriz, MdOutlinePerson, MdOutlineSettings } from "react-icons/md"

export default function DashboardMenu(props: Record<string, unknown>) {
  
  const textColor = useColorModeValue("secondaryGray.500", "white")
  const hoverColor = useColorModeValue("secondaryGray.900", "secondaryGray.500")
  const iconColor = useColorModeValue("brand.500", "white")
  const bgList = useColorModeValue("white", "whiteAlpha.100")
  const bgShadow = useColorModeValue("14px 17px 40px 4px rgba(112, 144, 176, 0.08)", "unset")
  const bgButton = useColorModeValue("secondaryGray.300", "whiteAlpha.100")
  const bgHover = useColorModeValue({ bg: "secondaryGray.400" }, { bg: "whiteAlpha.50" })
  const bgFocus = useColorModeValue({ bg: "secondaryGray.300" }, { bg: "whiteAlpha.100" })

  return (
    <Menu>
      <MenuButton
        alignItems="center"
        justifyContent="center"
        bg={bgButton}
        _hover={bgHover}
        _focus={bgFocus}
        _active={bgFocus}
        w="37px"
        h="37px"
        lineHeight="100%"
        borderRadius="10px"
        {...props}
      >
        <Icon as={MdOutlineMoreHoriz} color={iconColor} w="24px" h="24px" />
      </MenuButton>
      <MenuList
        w="150px"
        minW="unset"
        maxW="150px !important"
        border="transparent"
        backdropFilter="blur(63px)"
        bg={bgList}
        boxShadow={bgShadow}
        borderRadius="20px"
        p="15px"
      >
        {[
          { icon: MdOutlinePerson, label: "Panel 1" },
          { icon: MdOutlineCardTravel, label: "Panel 2" },
          { icon: MdOutlineLightbulb, label: "Panel 3" },
          { icon: MdOutlineSettings, label: "Panel 4" },
        ].map((item) => (
          <MenuItem
            key={item.label}
            transition="0.2s linear"
            color={textColor}
            p="0px"
            borderRadius="8px"
            _hover={{ color: hoverColor, bg: "unset" }}
            _active={{ bg: "transparent" }}
            _focus={{ bg: "transparent" }}
            mb={item.label === "Panel 4" ? "0px" : "10px"}
          >
            <Flex align="center">
              <Icon as={item.icon} h="16px" w="16px" me="8px" />
              <Text fontSize="sm" fontWeight="400">
                {item.label}
              </Text>
            </Flex>
          </MenuItem>
        ))}
      </MenuList>
    </Menu>
  )
}
