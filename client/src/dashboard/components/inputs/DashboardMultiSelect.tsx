import {
  Box,
  Button,
  Flex,
  Icon,
  Menu,
  MenuButton,
  MenuItem,
  MenuList,
  Portal,
  Text,
  useColorModeValue,
  type BoxProps,
} from "@chakra-ui/react"
import { MdCheck, MdKeyboardArrowDown } from "react-icons/md"

export type DashboardMultiSelectOption<T extends string = string> = {
  value: T
  label: string
  description?: string
}

type DashboardMultiSelectProps<T extends string = string> = Omit<BoxProps, "onChange"> & {
  value: T[]
  options: DashboardMultiSelectOption<T>[]
  onChange: (value: T[]) => void
  placeholder?: string
  allLabel?: string
  isDisabled?: boolean
}

export default function DashboardMultiSelect<T extends string = string>({
  value,
  options,
  onChange,
  placeholder = "Select options",
  allLabel = "All options",
  isDisabled = false,
  ...boxProps
}: DashboardMultiSelectProps<T>) {
  const selectedSet = new Set(value)
  const selectedOptions = options.filter((option) => selectedSet.has(option.value))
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
  const chipBg = useColorModeValue("white", "whiteAlpha.100")
  const chipBorder = useColorModeValue("secondaryGray.200", "whiteAlpha.100")

  function toggleOption(nextValue: T) {
    if (selectedSet.has(nextValue)) {
      onChange(value.filter((item) => item !== nextValue))
      return
    }

    onChange([...value, nextValue])
  }

  const label =
    selectedOptions.length === 0
      ? allLabel
      : selectedOptions.length === 1
        ? selectedOptions[0].label
        : `${selectedOptions.length} selected`

  return (
    <Box {...boxProps}>
      <Menu isLazy closeOnSelect={false} placement="bottom-end" autoSelect={false}>
        {({ isOpen }) => (
          <>
            <MenuButton
              as={Button}
              w="100%"
              minH="48px"
              h="auto"
              px="14px"
              py="8px"
              borderRadius="16px"
              border="1px solid"
              borderColor={buttonBorder}
              bg={buttonBg}
              boxShadow="none"
              fontWeight="700"
              color={selectedOptions.length ? buttonText : placeholderColor}
              isDisabled={isDisabled}
              _hover={{ bg: buttonHover }}
              _active={{ bg: buttonHover }}
              _focusVisible={{
                borderColor: "brand.400",
                boxShadow: "0 0 0 1px var(--chakra-colors-brand-400)",
              }}
            >
              <Flex align="center" justify="space-between" w="100%" gap="10px">
                <Flex align="center" gap="6px" wrap="wrap" minW="0" flex="1">
                  {selectedOptions.length <= 2 && selectedOptions.length > 0 ? (
                    selectedOptions.map((option) => (
                      <Box
                        key={option.value}
                        px="9px"
                        py="5px"
                        borderRadius="999px"
                        bg={chipBg}
                        border="1px solid"
                        borderColor={chipBorder}
                        maxW="100%"
                      >
                        <Text color={buttonText} fontSize="xs" fontWeight="800" noOfLines={1}>
                          {option.label}
                        </Text>
                      </Box>
                    ))
                  ) : (
                    <Text textAlign="left" noOfLines={1}>
                      {options.length ? label : placeholder}
                    </Text>
                  )}
                </Flex>
                <Icon
                  as={MdKeyboardArrowDown}
                  boxSize="20px"
                  color={selectedOptions.length ? buttonText : placeholderColor}
                  transform={isOpen ? "rotate(180deg)" : "rotate(0deg)"}
                  transition="transform 0.2s ease"
                  flexShrink={0}
                />
              </Flex>
            </MenuButton>

            <Portal>
              <MenuList
                p="8px"
                minW="280px"
                maxW="calc(100vw - 32px)"
                maxH="360px"
                overflowY="auto"
                borderRadius="20px"
                border="1px solid"
                borderColor={listBorder}
                bg={listBg}
                backdropFilter="blur(22px)"
                boxShadow={listShadow}
                zIndex="dropdown"
              >
                <MenuItem
                  onClick={() => onChange([])}
                  borderRadius="14px"
                  px="14px"
                  py="11px"
                  mb="4px"
                  bg={value.length === 0 ? activeBg : "transparent"}
                  color={value.length === 0 ? activeText : buttonText}
                  fontWeight="800"
                  _hover={{ bg: value.length === 0 ? activeBg : itemHoverBg }}
                  _focus={{ bg: value.length === 0 ? activeBg : itemHoverBg }}
                >
                  <Flex align="center" justify="space-between" w="100%" gap="12px">
                    <Text>{allLabel}</Text>
                    {value.length === 0 ? <Icon as={MdCheck} boxSize="18px" /> : null}
                  </Flex>
                </MenuItem>
                {options.map((option) => {
                  const isActive = selectedSet.has(option.value)

                  return (
                    <MenuItem
                      key={option.value}
                      onClick={() => toggleOption(option.value)}
                      borderRadius="14px"
                      px="14px"
                      py="11px"
                      mb="4px"
                      bg={isActive ? activeBg : "transparent"}
                      color={isActive ? activeText : buttonText}
                      fontWeight="800"
                      _hover={{ bg: isActive ? activeBg : itemHoverBg }}
                      _focus={{ bg: isActive ? activeBg : itemHoverBg }}
                    >
                      <Flex align="center" justify="space-between" w="100%" gap="12px">
                        <Box minW="0">
                          <Text noOfLines={1}>{option.label}</Text>
                          {option.description ? (
                            <Text color={placeholderColor} fontSize="xs" fontWeight="700" noOfLines={1}>
                              {option.description}
                            </Text>
                          ) : null}
                        </Box>
                        {isActive ? <Icon as={MdCheck} boxSize="18px" flexShrink={0} /> : null}
                      </Flex>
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
