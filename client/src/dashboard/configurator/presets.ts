export type DashboardPreset = "purple" | "green" | "orange" | "red" | "blue" | "teal"
export type DashboardSurface = "filled" | "transparent"
export type DashboardSidebarMode = "default" | "minimized"

export type DashboardPresetDefinition = {
  id: DashboardPreset
  label: string
  primary: string
  secondary: string
  brand100: string
  brand200: string
  brand400: string
  brand500: string
  brand600: string
  brand700: string
}

export const dashboardPresets: DashboardPresetDefinition[] = [
  {
    id: "purple",
    label: "Purple",
    primary: "#7551FF",
    secondary: "#4318FF",
    brand100: "#E9E3FF",
    brand200: "#7551FF",
    brand400: "#7551FF",
    brand500: "#4318FF",
    brand600: "#3311DB",
    brand700: "#190793",
  },
  {
    id: "green",
    label: "Green",
    primary: "#01B574",
    secondary: "#047857",
    brand100: "#DDF7EE",
    brand200: "#34D399",
    brand400: "#01B574",
    brand500: "#059669",
    brand600: "#047857",
    brand700: "#065F46",
  },
  {
    id: "orange",
    label: "Orange",
    primary: "#FFB547",
    secondary: "#FF8A00",
    brand100: "#FFF4DC",
    brand200: "#FFB547",
    brand400: "#FFB547",
    brand500: "#FF9F1C",
    brand600: "#E07D00",
    brand700: "#9A5700",
  },
  {
    id: "red",
    label: "Red",
    primary: "#EE5D50",
    secondary: "#E11D48",
    brand100: "#FFE5E8",
    brand200: "#FB7185",
    brand400: "#EE5D50",
    brand500: "#E11D48",
    brand600: "#BE123C",
    brand700: "#881337",
  },
  {
    id: "blue",
    label: "Blue",
    primary: "#3965FF",
    secondary: "#1B3BBB",
    brand100: "#E1EAFF",
    brand200: "#5B8BFF",
    brand400: "#3965FF",
    brand500: "#1B3BBB",
    brand600: "#1D2F9E",
    brand700: "#17246F",
  },
  {
    id: "teal",
    label: "Teal",
    primary: "#14B8A6",
    secondary: "#0F766E",
    brand100: "#DDF8F5",
    brand200: "#2DD4BF",
    brand400: "#14B8A6",
    brand500: "#0F766E",
    brand600: "#115E59",
    brand700: "#134E4A",
  },
]

export const dashboardPresetMap = dashboardPresets.reduce<Record<DashboardPreset, DashboardPresetDefinition>>(
  (result, preset) => {
    result[preset.id] = preset
    return result
  },
  {
    purple: dashboardPresets[0],
    green: dashboardPresets[1],
    orange: dashboardPresets[2],
    red: dashboardPresets[3],
    blue: dashboardPresets[4],
    teal: dashboardPresets[5],
  },
)
