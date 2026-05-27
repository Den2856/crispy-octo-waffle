import { Box, Button, Icon, Menu, MenuButton, MenuItem, MenuList, Portal, Text, useColorModeValue, type BoxProps, } from "@chakra-ui/react"
import { MdKeyboardArrowDown } from "react-icons/md"

export type DashboardSelectOption<T extends string = string> = {
  value: T
  label: string
}

type DashboardSelectProps<T extends string = string> = Omit<BoxProps, "onChange"> & {
  value: T
  options: DashboardSelectOption<T>[]
  onChange: (value: T) => void
  placeholder?: string
  isDisabled?: boolean
}

export default function DashboardSelect<T extends string = string>({ value, options, onChange, placeholder = "Select option", isDisabled = false, ...boxProps }: DashboardSelectProps<T>) {
  const selectedOption = options.find((option) => option.value === value)
  const buttonBg = useColorModeValue("secondaryGray.300", "navy.700")
  const buttonBorder = useColorModeValue("secondaryGray.200", "whiteAlpha.100")
  const buttonHover = useColorModeValue("secondaryGray.400", "whiteAlpha.200")
  const buttonText = useColorModeValue("secondaryGray.900", "white")
  const placeholderColor = useColorModeValue("secondaryGray.600", "secondaryGray.400")
  const listBg = useColorModeValue("rgba(255, 255, 255, 0.96)", "rgba(17, 28, 68, 0.96)")
  const listBorder = useColorModeValue("secondaryGray.200", "whiteAlpha.100")
  const listShadow = useColorModeValue("0px 18px 40px rgba(112, 144, 176, 0.18)", "0px 18px 40px rgba(0, 0, 0, 0.28)")
  const itemHoverBg = useColorModeValue("secondaryGray.300", "whiteAlpha.100")
  const activeBg = useColorModeValue("rgba(67, 24, 255, 0.12)", "rgba(117, 81, 255, 0.22)")
  const activeText = useColorModeValue("brand.500", "brand.200")

  return (
    <Box {...boxProps}>
      <Menu isLazy placement="bottom-end" autoSelect={false}>
        {({ isOpen }) => (
          <>
            <MenuButton
              as={Button}
              w="100%"
              h="48px"
              px="16px"
              borderRadius="16px"
              border="1px solid"
              borderColor={buttonBorder}
              bg={buttonBg}
              boxShadow="none"
              fontWeight="700"
              color={selectedOption ? buttonText : placeholderColor}
              isDisabled={isDisabled}
              _hover={{ bg: buttonHover }}
              _active={{ bg: buttonHover }}
              _focusVisible={{
                borderColor: "brand.400",
                boxShadow: "0 0 0 1px var(--chakra-colors-brand-400)",
              }}
            >
              <Box display="flex" alignItems="center" justifyContent="space-between" w="100%" gap="10px">
                <Text flex="1" minW="0" textAlign="left" noOfLines={1}>
                  {selectedOption?.label || placeholder}
                </Text>
                <Icon
                  as={MdKeyboardArrowDown}
                  boxSize="20px"
                  color={selectedOption ? buttonText : placeholderColor}
                  transform={isOpen ? "rotate(180deg)" : "rotate(0deg)"}
                  transition="transform 0.2s ease"
                  flexShrink={0}
                />
              </Box>
            </MenuButton>

            <Portal>
              <MenuList
                p="8px"
                minW="unset"
                w="max-content"
                maxW="calc(100vw - 32px)"
                borderRadius="20px"
                border="1px solid"
                borderColor={listBorder}
                bg={listBg}
                backdropFilter="blur(22px)"
                boxShadow={listShadow}
                overflow="hidden"
                zIndex="dropdown"
              >
                {options.map((option) => {
                  const isActive = option.value === value

                  return (
                    <MenuItem
                      key={option.value}
                      onClick={() => onChange(option.value)}
                      borderRadius="14px"
                      px="14px"
                      py="11px"
                      mb="4px"
                      whiteSpace="nowrap"
                      bg={isActive ? activeBg : "transparent"}
                      color={isActive ? activeText : buttonText}
                      fontWeight={isActive ? "800" : "700"}
                      _hover={{ bg: isActive ? activeBg : itemHoverBg }}
                      _focus={{ bg: isActive ? activeBg : itemHoverBg }}
                      _active={{ bg: isActive ? activeBg : itemHoverBg }}
                    >
                      {option.label}
                    </MenuItem>
                  )
                })}
              </MenuList>
            </Portal>
          </>
        )}
      </Menu>
    </Box>
  )
}
