import { chakra, forwardRef, useColorModeValue, useStyleConfig } from "@chakra-ui/react"
import type { CustomCardProps } from "../theme/theme"
import { useDashboardConfigurator } from "../configurator/DashboardConfiguratorContext"

const Card = forwardRef<CustomCardProps, "div">((props, ref) => {
  const { size, variant, ...rest } = props
  const styles = useStyleConfig("Card", { size, variant })
  const { surface } = useDashboardConfigurator()
  const transparentBg = useColorModeValue("rgba(255, 255, 255, 0.74)", "rgba(17, 28, 68, 0.72)")
  const transparentBorder = useColorModeValue("#E6ECFA", "rgba(255, 255, 255, 0.08)")
  const transparentShadow = useColorModeValue("0px 18px 40px rgba(112, 144, 176, 0.12)", "unset")

  const cardStyles =
    surface === "transparent"
      ? {
          ...styles,
          bg: transparentBg,
          backdropFilter: "blur(18px)",
          border: "1px solid",
          borderColor: transparentBorder,
          boxShadow: transparentShadow,
        }
      : styles

  return <chakra.div ref={ref} __css={cardStyles} {...rest} />
})

export default Card
