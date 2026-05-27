import { Box, Flex, Text, useColorModeValue, type FlexProps } from "@chakra-ui/react"
import { useDropzone, type Accept } from "react-dropzone"
import type { ReactNode } from "react"

type DropzoneProps = FlexProps & {
  dropContent: ReactNode
  helperText?: string
  accept?: Accept
  maxFiles?: number
  multiple?: boolean
  onFilesDrop?: (acceptedFiles: File[]) => void
}

export default function Dropzone({
  dropContent,
  helperText,
  accept,
  maxFiles,
  multiple,
  onFilesDrop,
  ...rest
}: DropzoneProps) {
  const bg = useColorModeValue("gray.100", "navy.700")
  const borderColor = useColorModeValue("secondaryGray.100", "whiteAlpha.100")
  const helperColor = useColorModeValue("secondaryGray.500", "secondaryGray.400")
  const { getRootProps, getInputProps, acceptedFiles } = useDropzone({
    accept,
    maxFiles,
    multiple,
    onDrop: onFilesDrop,
  })

  return (
    <Flex
      align="center"
      justify="center"
      direction="column"
      bg={bg}
      border="1px dashed"
      borderColor={borderColor}
      borderRadius="16px"
      w="100%"
      h="max-content"
      minH="100%"
      cursor="pointer"
      p="20px"
      {...getRootProps({ className: "dropzone" })}
      {...rest}
    >
      <input {...getInputProps()} />
      <Box textAlign="center">{dropContent}</Box>
      <Text mt="10px" fontSize="xs" color={helperColor} textAlign="center">
        {acceptedFiles.length > 0 ? acceptedFiles.map((file) => file.name).join(", ") : helperText}
      </Text>
    </Flex>
  )
}
