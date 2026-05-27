import { Box, Flex, SimpleGrid, Text, useColorModeValue } from "@chakra-ui/react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type LabelProps,
} from "recharts"
import Card from "../components/Card"

type ComparisonPoint = {
  name: string
  value: number
}

type ThreeDBarProps = {
  x?: number
  y?: number
  width?: number
  height?: number
  fill?: string
}

const costData: ComparisonPoint[] = [
  {
    name: "Базовый вариант",
    value: 592_450.44,
  },
  {
    name: "Предлагаемый вариант",
    value: 165_115.3,
  },
]

const laborData: ComparisonPoint[] = [
  {
    name: "Базовый вариант",
    value: 793,
  },
  {
    name: "Предлагаемый вариант",
    value: 144,
  },
]

function formatRubNumber(value: number) {
  return new Intl.NumberFormat("ru-RU", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)
}

function formatInteger(value: number) {
  return new Intl.NumberFormat("ru-RU", {
    maximumFractionDigits: 0,
  }).format(value)
}

function ThreeDBar({ x = 0, y = 0, width = 0, height = 0, fill = "#FFC000" }: ThreeDBarProps) {
  const depth = Math.min(22, Math.max(12, width * 0.22))
  const frontX = x
  const frontY = y + depth
  const frontHeight = Math.max(0, height - depth)
  const sideColor = "#9E7600"
  const topColor = "#D19A00"

  return (
    <g>
      <polygon
        points={`${frontX},${frontY} ${frontX + depth},${y} ${frontX + width + depth},${y} ${frontX + width},${frontY}`}
        fill={topColor}
      />
      <polygon
        points={`${frontX + width},${frontY} ${frontX + width + depth},${y} ${frontX + width + depth},${frontY + frontHeight} ${frontX + width},${frontY + frontHeight}`}
        fill={sideColor}
      />
      <rect x={frontX} y={frontY} width={width} height={frontHeight} fill={fill} />
    </g>
  )
}

function BarValueLabel({
  x,
  y,
  width,
  height,
  value,
  valueFormatter,
}: LabelProps & {
  valueFormatter: (value: number) => string
}) {
  if (
    typeof x !== "number" ||
    typeof y !== "number" ||
    typeof width !== "number" ||
    typeof height !== "number" ||
    typeof value !== "number"
  ) {
    return null
  }

  return (
    <text
      x={x + width / 2}
      y={y + height / 2 + 12}
      textAnchor="middle"
      dominantBaseline="middle"
      fill="#39475C"
      fontSize="15"
      fontWeight="700"
    >
      {valueFormatter(value)}
    </text>
  )
}

type ComparisonBarChartProps = {
  title: string
  data: ComparisonPoint[]
  domainMax: number
  ticks: number[]
  formatter: (value: number) => string
}

function ComparisonBarChart({ title, data, domainMax, ticks, formatter }: ComparisonBarChartProps) {
  return (
    <Box
      bg="white"
      border="1px solid #D9D9D9"
      boxShadow="0 1px 2px rgba(15, 23, 42, 0.08)"
      minH="390px"
      px={{ base: "16px", lg: "22px" }}
      pt="18px"
      pb="14px"
    >
      <Text color="#34465E" fontSize={{ base: "xl", lg: "2xl" }} fontWeight="900" textAlign="center" mb="8px">
        {title}
      </Text>

      <Box h="318px">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 22, right: 24, bottom: 18, left: 16 }} barCategoryGap="38%">
            <CartesianGrid stroke="#DDDDDD" vertical={false} />
            <XAxis
              dataKey="name"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#6C6C6C", fontSize: 13, fontWeight: 700 }}
              interval={0}
            />
            <YAxis
              domain={[0, domainMax]}
              ticks={ticks}
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#6C6C6C", fontSize: 13, fontWeight: 700 }}
              tickFormatter={formatInteger}
              width={72}
            />
            <Tooltip
              cursor={{ fill: "rgba(255, 192, 0, 0.08)" }}
              formatter={(value) => formatter(Number(value))}
              labelStyle={{ color: "#34465E", fontWeight: 800 }}
            />
            <Bar
              dataKey="value"
              fill="#FFC000"
              maxBarSize={74}
              shape={(props) => <ThreeDBar {...(props as ThreeDBarProps)} />}
            >
              <LabelList dataKey="value" content={(props) => <BarValueLabel {...props} valueFormatter={formatter} />} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </Box>
    </Box>
  )
}

export default function EconomicChangesPage() {
  const textColorPrimary = useColorModeValue("secondaryGray.900", "white")
  const textColorSecondary = useColorModeValue("secondaryGray.600", "secondaryGray.400")

  return (
    <Box>
      <Flex align={{ base: "flex-start", lg: "center" }} justify="space-between" gap="18px" mb="24px" wrap="wrap">
        <Box>
          <Text color={textColorSecondary} fontSize="sm" fontWeight="600" mb="6px">
            Pages / Economic efficiency
          </Text>
          <Text color={textColorPrimary} fontSize={{ base: "3xl", lg: "4xl" }} fontWeight="900" lineHeight="1">
            Изменение затрат проекта
          </Text>
        </Box>
      </Flex>

      <Card p={{ base: "16px", lg: "22px" }}>
        <SimpleGrid columns={{ base: 1, xl: 2 }} spacing="24px">
          <ComparisonBarChart
            title="Изменение стоимостных затрат, руб"
            data={costData}
            domainMax={650_000}
            ticks={[0, 100_000, 200_000, 300_000, 400_000, 500_000, 600_000]}
            formatter={formatRubNumber}
          />

          <ComparisonBarChart
            title="Изменение трудовых затрат, час"
            data={laborData}
            domainMax={850}
            ticks={[0, 100, 200, 300, 400, 500, 600, 700, 800]}
            formatter={formatInteger}
          />
        </SimpleGrid>
      </Card>
    </Box>
  )
}
