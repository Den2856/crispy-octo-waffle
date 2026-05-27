import { Flex, type FlexProps } from "@chakra-ui/react"
import type { ReactNode } from "react"

type IconBoxProps = FlexProps & {
  icon: ReactNode
}

export default function IconBox({ icon, ...rest }: IconBoxProps) {
  return (
    <Flex alignItems="center" justifyContent="center" borderRadius="50%" {...rest}>
      {icon}
    </Flex>
  )
}
