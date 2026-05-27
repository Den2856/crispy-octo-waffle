import {
  Badge,
  Box,
  Flex,
  Grid,
  HStack,
  Icon,
  SimpleGrid,
  Text,
  useColorModeValue,
} from "@chakra-ui/react"
import { useMemo } from "react"
import { MdAccountBalance, MdInsights, MdSavings, MdTimeline } from "react-icons/md"
import {
  CartesianGrid,
  LabelList,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type LabelProps,
} from "recharts"
import Card from "../components/Card"
import { buildInvestmentPaybackModel, type InvestmentMonth } from "../utils/investmentPayback"

const visiblePeriods = 14

function formatRub(value: number) {
  return new Intl.NumberFormat("ru-RU", {
    maximumFractionDigits: 0,
  }).format(Math.round(value)) + " ₽"
}

function formatPercent(value: number) {
  return new Intl.NumberFormat("ru-RU", {
    style: "percent",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)
}

function formatMonths(value: number) {
  if (!Number.isFinite(value)) {
    return "не окупается"
  }

  return new Intl.NumberFormat("ru-RU", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)
}

function formatChartNumber(value: number) {
  return new Intl.NumberFormat("ru-RU", {
    maximumFractionDigits: 0,
  }).format(Math.round(value))
}

type DiscountedCashFlowPoint = {
  period: number
  value: number
}

const screenshotDiscountedCashFlowData: DiscountedCashFlowPoint[] = [
  { period: 1, value: 90147 },
  { period: 2, value: 88815 },
  { period: 3, value: 87502 },
  { period: 4, value: 86209 },
  { period: 5, value: 84935 },
  { period: 6, value: 83680 },
  { period: 7, value: 96860 },
  { period: 8, value: 95428 },
  { period: 9, value: 94018 },
  { period: 10, value: 92629 },
  { period: 11, value: 91260 },
  { period: 12, value: 89911 },
  { period: 13, value: 101767 },
  { period: 14, value: 100263 },
  { period: 15, value: 98781 },
  { period: 16, value: 97321 },
  { period: 17, value: 95883 },
  { period: 18, value: 94466 },
  { period: 19, value: 105128 },
  { period: 20, value: 103574 },
  { period: 21, value: 102044 },
  { period: 22, value: 100536 },
  { period: 23, value: 99050 },
  { period: 24, value: 97586 },
  { period: 25, value: 112685 },
  { period: 26, value: 111019 },
  { period: 27, value: 109379 },
  { period: 28, value: 107762 },
  { period: 29, value: 106170 },
  { period: 30, value: 104601 },
  { period: 31, value: 118182 },
  { period: 32, value: 116436 },
  { period: 33, value: 114715 },
  { period: 34, value: 113020 },
  { period: 35, value: 111350 },
  { period: 36, value: 109704 },
  { period: 37, value: 126529 },
  { period: 38, value: 124659 },
  { period: 39, value: 122817 },
  { period: 40, value: 121002 },
  { period: 41, value: 119214 },
  { period: 42, value: 117452 },
  { period: 43, value: 132586 },
  { period: 44, value: 130626 },
  { period: 45, value: 128696 },
  { period: 46, value: 126794 },
  { period: 47, value: 124920 },
  { period: 48, value: 123074 },
]

function getRoundedChartMax(data: DiscountedCashFlowPoint[]) {
  const maxValue = Math.max(...data.map((item) => item.value), 0)
  return Math.max(20_000, Math.ceil((maxValue * 1.12) / 20_000) * 20_000)
}

function CashFlowLabel(props: LabelProps) {
  const { x, y, value, index } = props

  if (typeof x !== "number" || typeof y !== "number" || typeof value !== "number") {
    return null
  }

  const offset = Number(index) % 2 === 0 ? -12 : 18

  return (
    <text
      x={x}
      y={y + offset}
      textAnchor="middle"
      dominantBaseline="middle"
      fill="#5D6472"
      fontSize="12"
      fontWeight="700"
    >
      {formatChartNumber(value)}
    </text>
  )
}

type CashFlowTooltipProps = {
  active?: boolean
  payload?: Array<{
    value?: number | string
  }>
  label?: string | number
}

function CashFlowTooltip({ active, payload, label }: CashFlowTooltipProps) {
  if (!active || !payload?.length) {
    return null
  }

  const value = Number(payload[0]?.value || 0)

  return (
    <Box
      bg="rgba(12,16,24,0.94)"
      border="1px solid rgba(255,255,255,0.14)"
      borderRadius="12px"
      px="12px"
      py="10px"
      boxShadow="0 18px 45px rgba(0,0,0,0.32)"
    >
      <Text color="white" fontSize="xs" fontWeight="800">
        Период {label}
      </Text>
      <Text color="#FFC107" fontSize="sm" fontWeight="900">
        {formatRub(value)}
      </Text>
    </Box>
  )
}

function PaybackChart({ data }: { data: DiscountedCashFlowPoint[] }) {
  const maxValue = useMemo(() => getRoundedChartMax(data), [data])
  const gridColor = useColorModeValue("#DADDE3", "rgba(255,255,255,0.15)")
  const textColor = useColorModeValue("#475569", "#A8B3CF")

  return (
    <Box overflowX="auto" pb="4px">
      <Box minW="1180px" h="430px">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 32, right: 42, bottom: 36, left: 8 }}>
            <CartesianGrid stroke={gridColor} vertical={false} />
            <XAxis
              dataKey="period"
              type="number"
              domain={[1, 48]}
              ticks={Array.from({ length: 48 }, (_, index) => index + 1)}
              axisLine={false}
              tickLine={false}
              tick={{ fill: textColor, fontSize: 12, fontWeight: 700 }}
              height={34}
            />
            <YAxis
              domain={[0, maxValue]}
              ticks={Array.from({ length: maxValue / 20_000 + 1 }, (_, index) => index * 20_000)}
              axisLine={false}
              tickLine={false}
              tick={{ fill: textColor, fontSize: 12, fontWeight: 700 }}
              tickFormatter={formatChartNumber}
              width={70}
            />
            <Tooltip cursor={{ stroke: "#FFC107", strokeWidth: 1.5 }} content={<CashFlowTooltip />} />
            <Line
              type="linear"
              dataKey="value"
              name="Дисконтированный чистый денежный поток"
              stroke="#FFC107"
              strokeWidth={5}
              dot={{ r: 4, fill: "#FFC107", stroke: "#FFC107", strokeWidth: 2 }}
              activeDot={{ r: 6, fill: "#FFC107", stroke: "#111827", strokeWidth: 2 }}
              isAnimationActive={false}
            >
              <LabelList dataKey="value" content={<CashFlowLabel />} />
            </Line>
          </LineChart>
        </ResponsiveContainer>
      </Box>
    </Box>
  )
}

function PaybackTable({ data }: { data: InvestmentMonth[] }) {
  const borderColor = useColorModeValue("#1E293B", "rgba(255,255,255,0.18)")
  const headerBg = useColorModeValue("#476FBB", "rgba(73, 113, 191, 0.56)")
  const cellBg = useColorModeValue("#D7E2F6", "rgba(255,255,255,0.08)")
  const labelBg = useColorModeValue("#B9CAE8", "rgba(255,255,255,0.12)")

  const rows = [
    {
      label: "первоначальные вложения, руб.",
      value: (item: InvestmentMonth) => (item.initialInvestmentRub === null ? "-" : formatRub(item.initialInvestmentRub)),
    },
    {
      label: "дисконтированный чистый денежный поток, руб.",
      value: (item: InvestmentMonth) => formatRub(item.discountedNetCashFlowRub),
    },
    {
      label: "окупаемость инвестиций, руб.",
      value: (item: InvestmentMonth) => formatRub(item.cumulativeDiscountedCashFlowRub),
    },
  ]

  return (
    <Box overflowX="auto">
      <Box
        as="table"
        minW="1060px"
        w="100%"
        sx={{
          borderCollapse: "collapse",
          "th, td": {
            border: `1px solid ${borderColor}`,
            padding: "7px 9px",
            fontSize: "13px",
            lineHeight: "1.25",
            whiteSpace: "nowrap",
          },
        }}
      >
        <thead>
          <tr>
            <Box as="th" w="260px" bg={headerBg} color="white" textAlign="left">
              период, месяц
            </Box>
            {data.map((item) => (
              <Box as="th" key={`month-${item.period}`} bg={headerBg} color="white" textAlign="right">
                {item.month}
              </Box>
            ))}
          </tr>
          <tr>
            <Box as="th" bg={headerBg} color="white" textAlign="left">
              номер периода
            </Box>
            {data.map((item) => (
              <Box as="th" key={`period-${item.period}`} bg={headerBg} color="white" textAlign="right">
                {item.period}
              </Box>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label}>
              <Box as="td" bg={labelBg} fontWeight="700">
                {row.label}
              </Box>
              {data.map((item) => (
                <Box as="td" key={`${row.label}-${item.period}`} bg={cellBg} textAlign="right">
                  {row.value(item)}
                </Box>
              ))}
            </tr>
          ))}
        </tbody>
      </Box>
    </Box>
  )
}

function MetricCard({
  label,
  value,
  icon,
}: {
  label: string
  value: string
  icon: typeof MdSavings
}) {
  const textColorPrimary = useColorModeValue("secondaryGray.900", "white")
  const textColorSecondary = useColorModeValue("secondaryGray.600", "secondaryGray.400")
  const iconBg = useColorModeValue("brand.50", "whiteAlpha.100")
  const iconColor = useColorModeValue("brand.500", "brand.300")

  return (
    <Card p="18px">
      <Flex align="center" gap="14px">
        <Flex align="center" justify="center" h="44px" w="44px" borderRadius="16px" bg={iconBg} color={iconColor}>
          <Icon as={icon} boxSize="22px" />
        </Flex>
        <Box minW="0">
          <Text color={textColorSecondary} fontSize="xs" fontWeight="700" textTransform="uppercase">
            {label}
          </Text>
          <Text color={textColorPrimary} fontSize="xl" fontWeight="900">
            {value}
          </Text>
        </Box>
      </Flex>
    </Card>
  )
}

export default function InvestmentPaybackPage() {
  const model = useMemo(() => buildInvestmentPaybackModel(), [])
  const tableData = model.months.slice(0, visiblePeriods + 1)
  const textColorPrimary = useColorModeValue("secondaryGray.900", "white")
  const textColorSecondary = useColorModeValue("secondaryGray.600", "secondaryGray.400")
  const surface = useColorModeValue("white", "rgba(255,255,255,0.03)")
  const borderColor = useColorModeValue("secondaryGray.200", "whiteAlpha.100")

  return (
    <Box>
      <Flex align={{ base: "flex-start", lg: "center" }} justify="space-between" gap="18px" mb="24px" wrap="wrap">
        <Box>
          <Text color={textColorSecondary} fontSize="sm" fontWeight="600" mb="6px">
            Pages / Economic efficiency
          </Text>
          <Text color={textColorPrimary} fontSize={{ base: "3xl", lg: "4xl" }} fontWeight="900" lineHeight="1">
            Окупаемость инвестиций
          </Text>
        </Box>

        <HStack spacing="10px" wrap="wrap">
          <Badge colorScheme="green" px="12px" py="7px" borderRadius="999px">
            расчет на {model.assumptions.horizonMonths} мес.
          </Badge>
          <Badge colorScheme="blue" px="12px" py="7px" borderRadius="999px">
            ставка дисконта {formatPercent(model.assumptions.monthlyDiscountRate)} / мес.
          </Badge>
        </HStack>
      </Flex>

      <SimpleGrid columns={{ base: 1, md: 2, xl: 4 }} spacing="20px" mb="20px">
        <MetricCard label="NPV" value={formatRub(model.npvRub)} icon={MdAccountBalance} />
        <MetricCard label="PI" value={model.profitabilityIndex.toFixed(2).replace(".", ",")} icon={MdInsights} />
        <MetricCard label="Простой срок" value={`${formatMonths(model.simplePaybackMonths)} мес.`} icon={MdTimeline} />
        <MetricCard label="Дисконтированный срок" value={`${formatMonths(model.discountedPaybackMonths)} мес.`} icon={MdSavings} />
      </SimpleGrid>

      <Grid templateColumns={{ base: "1fr", xl: "1.35fr 0.65fr" }} gap="20px" mb="20px">
        <Card p={{ base: "18px", lg: "24px" }}>
          <Flex align="center" justify="space-between" gap="16px" mb="18px" wrap="wrap">
            <Box>
              <Text color={textColorPrimary} fontSize="xl" fontWeight="900">
                Расчет по периодам
              </Text>
              <Text color={textColorSecondary} fontSize="sm">
                Таблица повторяет структуру Excel: период, дисконтированный поток и накопленная окупаемость.
              </Text>
            </Box>
            <Badge px="12px" py="7px" borderRadius="999px" bg={surface} border="1px solid" borderColor={borderColor}>
              первые {visiblePeriods} месяцев
            </Badge>
          </Flex>

          <PaybackTable data={tableData} />
        </Card>

        <Card p={{ base: "18px", lg: "24px" }}>
          <Text color={textColorPrimary} fontSize="xl" fontWeight="900" mb="16px">
            Итоговые показатели
          </Text>

          <Box
            as="table"
            w="100%"
            sx={{
              borderCollapse: "collapse",
              "td, th": {
                border: `1px solid ${borderColor}`,
                padding: "11px 12px",
                fontSize: "14px",
              },
            }}
          >
            <tbody>
              {[
                ["Ставка дисконта", formatPercent(model.assumptions.monthlyDiscountRate), formatPercent(0.1956)],
                ["NPV", formatRub(model.npvRub), ""],
                ["PI", model.profitabilityIndex.toFixed(2).replace(".", ","), ""],
                ["Простой срок окупаемости", `${formatMonths(model.simplePaybackMonths)} мес.`, ""],
                ["Дисконтированный срок окупаемости", `${formatMonths(model.discountedPaybackMonths)} мес.`, ""],
                ["ROI по чистой прибыли", formatPercent(model.monthlyRoi), formatPercent(model.annualRoi)],
                ["IRR", formatPercent(model.monthlyIrr), formatPercent(model.annualIrr)],
              ].map(([label, monthly, annual]) => (
                <tr key={label}>
                  <Box as="td" color={textColorPrimary} fontWeight="800">
                    {label}
                  </Box>
                  <Box as="td" color={textColorPrimary} textAlign="right">
                    {monthly}
                  </Box>
                  <Box as="td" color={textColorSecondary} textAlign="right">
                    {annual}
                  </Box>
                </tr>
              ))}
            </tbody>
          </Box>

          <Text color={textColorSecondary} fontSize="xs" mt="14px">
            Второй числовой столбец показывает месячное значение, третий — годовое значение, где применимо.
          </Text>
        </Card>
      </Grid>

      <Card p={{ base: "18px", lg: "24px" }}>
        <Flex align="center" justify="space-between" gap="16px" mb="16px" wrap="wrap">
          <Box>
            <Text color={textColorPrimary} fontSize="xl" fontWeight="900">
              Дисконтированный чистый денежный поток
            </Text>
            <Text color={textColorSecondary} fontSize="sm">
              Линия показывает динамику дисконтированного чистого денежного потока за 48 месяцев.
            </Text>
          </Box>
          <Text color={textColorSecondary} fontSize="sm" fontWeight="700">
            Рисунок №3.4
          </Text>
        </Flex>

        <PaybackChart data={screenshotDiscountedCashFlowData} />
      </Card>
    </Box>
  )
}
