import { Avatar, Box, Button, Flex, Icon, Text, useColorModeValue } from "@chakra-ui/react"
import { useEffect, useState } from "react"
import { MdCheckCircle, MdUpload } from "react-icons/md"
import { useAuth } from "../../../context/Auth"
import Card from "../Card"
import Dropzone from "./Dropzone"

type UploadProps = {
  onClose?: () => void
} & Record<string, unknown>

type MessageTone = "default" | "success" | "error"

function readFileAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result)
        return
      }

      reject(new Error("Unable to read image"))
    }

    reader.onerror = () => reject(new Error("Unable to read image"))
    reader.readAsDataURL(file)
  })
}

function loadImage(dataUrl: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new window.Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error("Unable to process image"))
    image.src = dataUrl
  })
}

async function createAvatarDataUrl(file: File) {
  const originalDataUrl = await readFileAsDataUrl(file)
  const image = await loadImage(originalDataUrl)

  const sourceSize = Math.min(image.width, image.height)
  const sourceX = (image.width - sourceSize) / 2
  const sourceY = (image.height - sourceSize) / 2
  const size = 320

  const canvas = document.createElement("canvas")
  canvas.width = size
  canvas.height = size

  const context = canvas.getContext("2d")

  if (!context) {
    throw new Error("Unable to prepare avatar")
  }

  context.drawImage(image, sourceX, sourceY, sourceSize, sourceSize, 0, 0, size, size)
  return canvas.toDataURL("image/jpeg", 0.86)
}

function MessageBox({ tone, text }: { tone: MessageTone; text: string }) {
  const bgByTone = {
    default: "secondaryGray.300",
    success: "green.100",
    error: "red.100",
  } as const

  const colorByTone = {
    default: "secondaryGray.700",
    success: "green.500",
    error: "red.500",
  } as const

  return (
    <Box mt="14px" borderRadius="16px" bg={bgByTone[tone]} px="14px" py="12px">
      <Text fontSize="sm" color={colorByTone[tone]}>
        {text}
      </Text>
    </Box>
  )
}

export default function Upload(props: UploadProps) {
  const { onClose, ...rest } = props
  const { user, removeAvatar, updateAvatar } = useAuth()
  const textColorPrimary = useColorModeValue("secondaryGray.900", "white")
  const brandColor = useColorModeValue("brand.500", "white")
  const textColorSecondary = "gray.400"
  const helperColor = useColorModeValue("secondaryGray.600", "secondaryGray.500")

  const [draftAvatarUrl, setDraftAvatarUrl] = useState("")
  const [isPreparing, setIsPreparing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [isRemoving, setIsRemoving] = useState(false)
  const [message, setMessage] = useState<{ tone: MessageTone; text: string } | null>(null)

  useEffect(() => {
    setDraftAvatarUrl("")
  }, [user?.avatarUrl])

  const currentAvatarUrl = draftAvatarUrl || user?.avatarUrl || undefined

  async function handleDrop(acceptedFiles: File[]) {
    const [file] = acceptedFiles

    if (!file) {
      return
    }

    setIsPreparing(true)
    setMessage(null)

    try {
      const nextAvatarUrl = await createAvatarDataUrl(file)
      setDraftAvatarUrl(nextAvatarUrl)
      setMessage({
        tone: "default",
        text: "Your new avatar is ready. Use the button below to save it to your profile.",
      })
    } catch (error) {
      setMessage({
        tone: "error",
        text: error instanceof Error ? error.message : "Failed to process the image.",
      })
    } finally {
      setIsPreparing(false)
    }
  }

  async function handleSave() {
    if (!draftAvatarUrl) {
      return
    }

    setIsSaving(true)
    setMessage(null)

    try {
      await updateAvatar(draftAvatarUrl)
      setDraftAvatarUrl("")
      setMessage({
        tone: "success",
        text: "Avatar saved successfully.",
      })
    } catch (error) {
      setMessage({
        tone: "error",
        text: error instanceof Error ? error.message : "Failed to save avatar.",
      })
    } finally {
      setIsSaving(false)
    }
  }

  async function handleRemove() {
    setIsRemoving(true)
    setMessage(null)

    try {
      await removeAvatar()
      setDraftAvatarUrl("")
      setMessage({
        tone: "success",
        text: "Avatar removed. Your initials are now used.",
      })
    } catch (error) {
      setMessage({
        tone: "error",
        text: error instanceof Error ? error.message : "Failed to remove avatar.",
      })
    } finally {
      setIsRemoving(false)
    }
  }

  return (
    <Card {...rest} alignItems="center" p="20px">
      <Flex h="100%" direction={{ base: "column", "2xl": "row" }}>
        <Dropzone
          w={{ base: "100%", "2xl": "268px" }}
          me="36px"
          maxH={{ base: "60%", lg: "50%", "2xl": "100%" }}
          minH={{ base: "60%", lg: "50%", "2xl": "100%" }}
          helperText="PNG, JPG, JPEG, WEBP or GIF. The image will be cropped to a square."
          accept={{
            "image/png": [],
            "image/jpeg": [],
            "image/webp": [],
            "image/gif": [],
          }}
          maxFiles={1}
          multiple={false}
          onFilesDrop={(acceptedFiles) => {
            void handleDrop(acceptedFiles)
          }}
          dropContent={
            <Box>
              <Avatar src={currentAvatarUrl} name={user?.fullName || "Luxerra User"} size="2xl" mx="auto" mb="14px" bg="brand.500" />
              <Flex justify="center" mx="auto" mb="12px" align="center" gap="8px">
                <Icon as={draftAvatarUrl ? MdCheckCircle : MdUpload} w="20px" h="20px" color={brandColor} />
                <Text fontSize="xl" fontWeight="700" color={brandColor}>
                  Upload Avatar
                </Text>
              </Flex>
              <Text fontSize="sm" fontWeight="500" color="secondaryGray.500">
                {isPreparing
                  ? "Preparing image..."
                  : "Drop a photo or click to choose an image"}
              </Text>
            </Box>
          }
        />
        <Flex direction="column" pe="44px">
          <Text color={textColorPrimary} fontWeight="bold" textAlign="start" fontSize="2xl" mt={{ base: "20px", "2xl": "50px" }}>
            Profile Avatar
          </Text>
          <Text color={textColorSecondary} fontSize="md" my={{ base: "auto", "2xl": "10px" }} mx="auto" textAlign="start">
            Use this block to upload a personal dashboard avatar. It will appear immediately in your profile, navbar, and sidebar.
          </Text>
          <Text color={helperColor} fontSize="sm" textAlign="start" mt="6px">
            {draftAvatarUrl
              ? "Your new image is ready to save."
              : "Your current avatar is already displayed above."}
          </Text>

          {message ? <MessageBox tone={message.tone} text={message.text} /> : null}

          <Flex w="100%">
            <Button
              me="12px"
              mb="50px"
              w="170px"
              minW="170px"
              mt={{ base: "20px", "2xl": "auto" }}
              variant="brand"
              fontWeight="500"
              onClick={handleSave}
              isDisabled={!draftAvatarUrl || isPreparing || isSaving || isRemoving}
            >
              {isSaving ? "Saving..." : "Save Avatar"}
            </Button>
            <Button
              me="12px"
              mb="50px"
              w="170px"
              minW="170px"
              mt={{ base: "20px", "2xl": "auto" }}
              colorScheme="red"
              variant="outline"
              fontWeight="500"
              onClick={handleRemove}
              isDisabled={(!user?.avatarUrl && !draftAvatarUrl) || isPreparing || isSaving || isRemoving}
            >
              {isRemoving ? "Removing..." : "Remove Avatar"}
            </Button>
            <Button
              mb="50px"
              w="170px"
              minW="170px"
              mt={{ base: "20px", "2xl": "auto" }}
              variant="light"
              fontWeight="500"
              onClick={onClose}
            >
              Cancel
            </Button>
          </Flex>
        </Flex>
      </Flex>
    </Card>
  )
}
