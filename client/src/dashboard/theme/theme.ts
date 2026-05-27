import { extendTheme, type HTMLChakraProps, type ThemeConfig, type ThemingProps, } from "@chakra-ui/react"
import { dashboardPresetMap, type DashboardPreset } from "../configurator/presets"

function modeValue<T>(light: T, dark: T, props: { colorMode: "light" | "dark" }) {
  return props.colorMode === "dark" ? dark : light
}

function hexToRgba(hex: string, alpha: number) {
  const normalizedHex = hex.replace("#", "")
  const value = normalizedHex.length === 3
    ? normalizedHex
        .split("")
        .map((char) => `${char}${char}`)
        .join("")
    : normalizedHex

  const red = Number.parseInt(value.slice(0, 2), 16)
  const green = Number.parseInt(value.slice(2, 4), 16)
  const blue = Number.parseInt(value.slice(4, 6), 16)

  return `rgba(${red}, ${green}, ${blue}, ${alpha})`
}

const config: ThemeConfig = {
  initialColorMode: "light",
  useSystemColorMode: false,
}

const baseColors = {
  secondaryGray: {
    100: "#E0E5F2",
    200: "#E1E9F8",
    300: "#F4F7FE",
    400: "#E9EDF7",
    500: "#8F9BBA",
    600: "#A3AED0",
    700: "#707EAE",
    800: "#707EAE",
    900: "#1B2559",
  },
  red: {
    100: "#FEEFEE",
    500: "#EE5D50",
    600: "#E31A1A",
  },
  blue: {
    50: "#EFF4FB",
    500: "#3965FF",
  },
  orange: {
    100: "#FFF6DA",
    500: "#FFB547",
  },
  green: {
    100: "#E6FAF5",
    500: "#01B574",
  },
  navy: {
    50: "#d0dcfb",
    100: "#aac0fe",
    200: "#a3b9f8",
    300: "#728fea",
    400: "#3652ba",
    500: "#1b3bbb",
    600: "#24388a",
    700: "#1B254B",
    800: "#111c44",
    900: "#0b1437",
  },
  gray: {
    100: "#FAFCFE",
    300: "#E2E8F0",
  },
}

const breakpoints = {
  sm: "320px",
  "2sm": "380px",
  md: "768px",
  lg: "960px",
  xl: "1200px",
  "2xl": "1600px",
  "3xl": "1920px",
}

export function createDashboardTheme(presetId: DashboardPreset = "purple") {
  const preset = dashboardPresetMap[presetId]
  const scrollbarTrackLight = hexToRgba(baseColors.secondaryGray[500], 0.18)
  const scrollbarTrackDark = hexToRgba(baseColors.secondaryGray[100], 0.12)
  const scrollbarThumbLight = `linear-gradient(180deg, ${preset.brand400} 0%, ${preset.brand500} 100%)`
  const scrollbarThumbDark = `linear-gradient(180deg, ${preset.brand200} 0%, ${preset.brand400} 100%)`
  const scrollbarThumbBorderLight = hexToRgba(baseColors.secondaryGray[300], 0.95)
  const scrollbarThumbBorderDark = hexToRgba(baseColors.navy[900], 0.92)
  const colors = {
    brand: {
      100: preset.brand100,
      200: preset.brand200,
      300: preset.brand200,
      400: preset.brand400,
      500: preset.brand500,
      600: preset.brand600,
      700: preset.brand700,
      800: preset.brand700,
      900: preset.brand700,
    },
    brandScheme: {
      100: preset.brand100,
      200: preset.brand200,
      300: preset.brand400,
      400: preset.brand400,
      500: preset.brand500,
      600: preset.brand600,
      700: preset.brand700,
      800: preset.brand700,
      900: preset.brand700,
    },
    ...baseColors,
  }

  const styles = {
    global: (props: { colorMode: "light" | "dark" }) => ({
      "html, body": {
        minHeight: "100%",
        fontFamily: "'DM Sans', sans-serif",
        backgroundColor: modeValue(colors.secondaryGray[300], colors.navy[900], props),
        backgroundImage: modeValue(
          `radial-gradient(circle at top right, ${hexToRgba(preset.primary, 0.14)} 0%, ${colors.secondaryGray[300]} 42%, ${colors.secondaryGray[300]} 100%)`,
          `radial-gradient(circle at top right, ${hexToRgba(preset.primary, 0.16)} 0%, ${colors.navy[900]} 36%, ${colors.navy[900]} 100%)`,
          props,
        ),
        color: modeValue(colors.secondaryGray[900], "white", props),
        letterSpacing: "-0.5px",
      },
      body: {
        overflowX: "hidden",
      },
      "#root": {
        minHeight: "100vh",
      },
      "*": {
        scrollbarWidth: "thin",
        scrollbarColor: modeValue(
          `${preset.brand500} ${scrollbarTrackLight}`,
          `${preset.brand200} ${scrollbarTrackDark}`,
          props,
        ),
      },
      "*::-webkit-scrollbar": {
        width: "12px",
        height: "12px",
      },
      "*::-webkit-scrollbar-track": {
        background: modeValue(scrollbarTrackLight, scrollbarTrackDark, props),
        borderRadius: "999px",
      },
      "*::-webkit-scrollbar-thumb": {
        background: modeValue(scrollbarThumbLight, scrollbarThumbDark, props),
        borderRadius: "999px",
        border: "3px solid",
        borderColor: modeValue(scrollbarThumbBorderLight, scrollbarThumbBorderDark, props),
      },
      "*::-webkit-scrollbar-thumb:hover": {
        background: modeValue(
          `linear-gradient(180deg, ${preset.brand500} 0%, ${preset.brand600} 100%)`,
          `linear-gradient(180deg, ${preset.brand400} 0%, ${preset.brand500} 100%)`,
          props,
        ),
      },
      "*::-webkit-scrollbar-corner": {
        background: "transparent",
      },
    }),
  }

  const components = {
    Button: {
      baseStyle: {
        borderRadius: "16px",
        boxShadow: "45px 76px 113px 7px rgba(112, 144, 176, 0.08)",
        transition: ".25s all ease",
        boxSizing: "border-box",
        _focus: {
          boxShadow: "none",
        },
        _active: {
          boxShadow: "none",
        },
      },
      variants: {
        brand: (props: { colorMode: "light" | "dark" }) => ({
          bg: modeValue("brand.500", "brand.400", props),
          color: "white",
          _focus: {
            bg: modeValue("brand.500", "brand.400", props),
          },
          _active: {
            bg: modeValue("brand.500", "brand.400", props),
          },
          _hover: {
            bg: modeValue("brand.600", "brand.400", props),
          },
        }),
        light: (props: { colorMode: "light" | "dark" }) => ({
          bg: modeValue("secondaryGray.300", "whiteAlpha.100", props),
          color: modeValue("secondaryGray.900", "white", props),
          _focus: {
            bg: modeValue("secondaryGray.300", "whiteAlpha.100", props),
          },
          _active: {
            bg: modeValue("secondaryGray.300", "whiteAlpha.100", props),
          },
          _hover: {
            bg: modeValue("secondaryGray.400", "whiteAlpha.200", props),
          },
        }),
      },
    },
    Card: {
      baseStyle: (props: { colorMode: "light" | "dark" }) => ({
        p: "20px",
        display: "flex",
        flexDirection: "column",
        width: "100%",
        position: "relative",
        borderRadius: "20px",
        minWidth: "0px",
        wordWrap: "break-word",
        bg: modeValue("#ffffff", "navy.800", props),
        backgroundClip: "border-box",
      }),
    },
    Switch: {
      baseStyle: {
        thumb: {
          fontWeight: 400,
          borderRadius: "50%",
          w: "16px",
          h: "16px",
          bg: "white",
          _checked: { transform: "translate(20px, 0px)" },
        },
        track: {
          display: "flex",
          alignItems: "center",
          boxSizing: "border-box",
          w: "40px",
          h: "20px",
          p: "2px",
          ps: "2px",
          _focus: {
            boxShadow: "none",
          },
        },
      },
      variants: {
        main: (props: { colorMode: "light" | "dark" }) => ({
          track: {
            bg: modeValue("gray.300", "navy.700", props),
            _checked: {
              bg: modeValue("brand.400", "brand.400", props),
            },
          },
        }),
      },
    },
  }

  return extendTheme({
    config,
    breakpoints,
    colors,
    styles,
    components,
  })
}

export interface CustomCardProps extends HTMLChakraProps<"div">, ThemingProps {}

const dashboardTheme = createDashboardTheme()

export default dashboardTheme
