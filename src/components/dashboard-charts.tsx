
"use client";

import type { ReactNode } from "react";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Cell,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  Legend,
  XAxis,
  YAxis,
} from "recharts";

// ============================================================
// TYPES
// ============================================================

export type Point = {
  name: string;
  value: number;
  total?: number;
  closed?: number;
};

export type MonthlyPoint = {
  name: string;
  open: number;
  closed: number;
};

export type RepeatUnit = {
  name: string;
  company: string;
  total: number;
  outstanding: number;
  last: string;
};

type Props = {
  category: Point[];
  section: Point[];
  aging: Point[];
  companyRate: Point[];
  monthly: MonthlyPoint[];
  repeatUnits: RepeatUnit[];
};

// ============================================================
// DESIGN SYSTEM
// ============================================================

const COLORS = {
  open: "#F28A35",
  closed: "#16A879",
  dark: "#172B24",
  text: "#71827A",
  grid: "#E8EFEB",
  muted: "#AAB8B1",
};

const palette = [
  "#16A879",
  "#F28A35",
  "#6385D8",
  "#E8B44B",
  "#8A75C4",
  "#D66B70",
];

const tooltipStyle = {
  backgroundColor: "#FFFFFF",
  border: "1px solid #E5ECE8",
  borderRadius: 14,
  color: COLORS.dark,
  boxShadow: "0 12px 32px rgba(23,43,36,0.12)",
  padding: "10px 14px",
};

// ============================================================
// FORMATTERS
// ============================================================

function formatNumber(value: number) {
  return Number(value || 0).toLocaleString("id-ID");
}

// ============================================================
// PANEL COMPONENT
// ============================================================

function Panel({
  title,
  note,
  children,
  className = "",
}: {
  title: string;
  note?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`command-panel ${className}`}>
      <header className="command-panel-head">
        <div>
          <h2>{title}</h2>
          {note && <p>{note}</p>}
        </div>
      </header>

      {children}
    </section>
  );
}

// ============================================================
// EMPTY STATE
// ============================================================

function Empty() {
  return (
    <div className="grid h-full min-h-[150px] place-items-center">
      <div className="text-center">
        <div className="mx-auto mb-3 grid h-10 w-10 place-items-center rounded-2xl bg-[#F0F5F2] text-[#8A9B92]">
          <span className="text-lg">—</span>
        </div>
        <p className="text-xs font-medium text-[#87958F]">
          Belum ada data pada cakupan ini.
        </p>
      </div>
    </div>
  );
}

// ============================================================
// MONTHLY TOOLTIP
// ============================================================

function MonthlyResolutionTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{
    dataKey?: string;
    value?: number | string | null;
  }>;
  label?: string | number;
}) {
  if (!active || !payload?.length) return null;

  const open = Number(
    payload.find(
      (item) => item.dataKey === "openDisplay"
    )?.value ?? 0
  );

  const closed = Number(
    payload.find(
      (item) => item.dataKey === "closed"
    )?.value ?? 0
  );

  return (
    <div className="min-w-[190px] overflow-hidden rounded-2xl border border-[#E7EEE9] bg-white shadow-2xl">
      <div className="border-b border-[#EDF2EF] bg-[#F8FAF9] px-4 py-3">
        <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#8A9B92]">
          Monthly performance
        </p>
        <p className="mt-1 text-sm font-bold text-[#172B24]">
          {label}
        </p>
      </div>

      <div className="space-y-3 px-4 py-3">
        <div className="flex items-center justify-between gap-8">
          <span className="flex items-center gap-2 text-xs font-medium text-[#71827A]">
            <span className="h-2.5 w-2.5 rounded-full bg-[#F28A35]" />
            Open
          </span>
          <strong className="text-sm font-bold text-[#E47A24]">
            {formatNumber(open)}
          </strong>
        </div>

        <div className="flex items-center justify-between gap-8">
          <span className="flex items-center gap-2 text-xs font-medium text-[#71827A]">
            <span className="h-2.5 w-2.5 rounded-full bg-[#16A879]" />
            Close
          </span>
          <strong className="text-sm font-bold text-[#11966C]">
            {formatNumber(closed)}
          </strong>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// MONTHLY FINDING MOVEMENT
// ============================================================

function MonthlyResolutionFlow({
  monthly,
}: {
  monthly: MonthlyPoint[];
}) {
  console.log("MONTHLY FINDING DATA:", monthly);

  const chartData = monthly.map((item) => ({
    ...item,
    openDisplay:
      Number(item.open) > 0 ? Number(item.open) : null,
  }));

  const maxValue = Math.max(
    1,
    ...monthly.map((item) =>
      Math.max(Number(item.open) || 0, Number(item.closed) || 0)
    )
  );

  const chartDomain = Math.ceil(maxValue * 1.15);

  return (
    <section className="command-panel command-primary-chart overflow-hidden">
      <div className="command-panel-head">
        <div>
          <h3>Finding Movement</h3>
          <p>Monthly comparison of open and closed findings</p>
        </div>

        <div className="flex items-center gap-2 rounded-full border border-[#E6EEE9] bg-[#F7FAF8] px-3 py-1.5">
          <span className="h-2 w-2 rounded-full bg-[#16A879]" />
          <span className="text-[10px] font-bold uppercase tracking-wide text-[#547166]">
            Monthly trend
          </span>
        </div>
      </div>

      <div className="h-[320px] w-full px-2 pb-2 pt-3 sm:px-4 lg:h-[370px]">
        {monthly.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={chartData}
              margin={{
                top: 16,
                right: 18,
                left: -14,
                bottom: 5,
              }}
            >
              <defs>
                <linearGradient
                  id="findingCloseGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor="#16A879"
                    stopOpacity={0.28}
                  />
                  <stop
                    offset="65%"
                    stopColor="#16A879"
                    stopOpacity={0.09}
                  />
                  <stop
                    offset="100%"
                    stopColor="#16A879"
                    stopOpacity={0.01}
                  />
                </linearGradient>

                <linearGradient
                  id="findingOpenGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor="#F28A35"
                    stopOpacity={0.15}
                  />
                  <stop
                    offset="100%"
                    stopColor="#F28A35"
                    stopOpacity={0}
                  />
                </linearGradient>
              </defs>

              <CartesianGrid
                stroke={COLORS.grid}
                strokeDasharray="4 6"
                vertical={false}
              />

              <XAxis
                dataKey="name"
                axisLine={false}
                tickLine={false}
                tick={{
                  fill: COLORS.text,
                  fontSize: 11,
                  fontWeight: 500,
                }}
                dy={12}
                interval="preserveStartEnd"
                padding={{ left: 8, right: 8 }}
              />

              <YAxis
                domain={[0, chartDomain]}
                allowDecimals={false}
                axisLine={false}
                tickLine={false}
                tick={{
                  fill: COLORS.text,
                  fontSize: 10,
                }}
                tickFormatter={(value) =>
                  Number(value).toLocaleString("id-ID")
                }
                width={46}
              />

              <Tooltip
                content={<MonthlyResolutionTooltip />}
                cursor={{
                  stroke: "#A7B8AE",
                  strokeDasharray: "4 5",
                }}
              />

              {/* CLOSE AREA */}

              <Area
                type="monotone"
                dataKey="closed"
                name="Close"
                stroke="#16A879"
                strokeWidth={3}
                strokeLinecap="round"
                fill="url(#findingCloseGradient)"
                dot={{
                  r: 3.5,
                  fill: "#16A879",
                  stroke: "#FFFFFF",
                  strokeWidth: 2,
                }}
                activeDot={{
                  r: 7,
                  fill: "#16A879",
                  stroke: "#FFFFFF",
                  strokeWidth: 3,
                }}
                animationDuration={1100}
                animationEasing="ease-out"
              />

              {/* OPEN LINE */}

              <Line
  type="monotone"
  dataKey="openDisplay"
  name="Open"
  stroke="#F28A35"
  strokeWidth={2.8}
  strokeLinecap="round"
  strokeLinejoin="round"
  dot={{
    r: 5,
    fill: "#F28A35",
    stroke: "#FFFFFF",
    strokeWidth: 2,
  }}
  activeDot={{
    r: 7,
    fill: "#F28A35",
    stroke: "#FFFFFF",
    strokeWidth: 3,
  }}
  connectNulls={false}
  isAnimationActive
  animationDuration={1200}
  animationEasing="ease-out"
/>
            </ComposedChart>
          </ResponsiveContainer>
        ) : (
          <Empty />
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EDF2EF] px-5 py-3">
        <div className="flex items-center gap-5">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#16A879]" />
            <span className="text-xs font-semibold text-[#64776D]">
              Close
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#F28A35]" />
            <span className="text-xs font-semibold text-[#64776D]">
              Open
            </span>
          </div>
        </div>

        <span className="text-[10px] font-medium text-[#9AA9A1]">
          Data displayed by month
        </span>
      </div>
    </section>
  );
}

// ============================================================
// PRIMARY DASHBOARD CHARTS
// ============================================================

export function PrimaryDashboardCharts({
  monthly,
  repeatUnits,
}: Pick<Props, "monthly" | "repeatUnits">) {
  const maxOutstanding = Math.max(
    1,
    ...repeatUnits.map((unit) => unit.outstanding)
  );

  return (
    <>
      <MonthlyResolutionFlow monthly={monthly} />

      <Panel
        title="Unit berulang"
        note="Prioritas inspeksi mendalam"
        className="command-repeat-panel"
      >
        <div className="repeat-table-head">
          <span>Unit / kontraktor</span>
          <span>Outstanding</span>
        </div>

        <div className="repeat-list">
          {repeatUnits.slice(0, 8).map((item, index) => (
            <div
              className="repeat-row"
              key={`${item.name}-${item.company}`}
            >
              <span className="repeat-rank">
                {String(index + 1).padStart(2, "0")}
              </span>

              <div className="min-w-0">
                <div className="flex items-baseline justify-between gap-3">
                  <b className="truncate">{item.name}</b>
                  <strong>{formatNumber(item.outstanding)}</strong>
                </div>

                <p>
                  {item.company} · terakhir {item.last}
                </p>

                <div className="repeat-track">
                  <i
                    style={{
                      width: `${Math.max(
                        0,
                        (item.outstanding / maxOutstanding) * 100
                      )}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          ))}

          {!repeatUnits.length && <Empty />}
        </div>
      </Panel>
    </>
  );
}

// ============================================================
// HORIZONTAL BAR CHART
// ============================================================


function HorizontalBars({
  data,
  color = "#16A879",
  suffix = "",
}: {
  data: Point[];
  color?: string;
  suffix?: string;
}) {
  if (!data.length) return <Empty />;

  const isPercentage = suffix === "%";

  return (
    <div className="space-y-4">
      {data.map((item, index) => {
        const value = Number(item.value) || 0;
        const percentage = isPercentage
          ? Math.min(100, Math.max(0, value))
          : 0;

        const barColor = isPercentage
          ? value >= 80
            ? "#16A879"
            : value >= 50
              ? "#E8B44B"
              : "#F28A35"
          : color;

        return (
          <div key={`${item.name}-${index}`} className="group">
            <div className="mb-2 flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg text-[10px] font-bold ${
                    index === 0
                      ? "bg-[#E5F5EE] text-[#11966C]"
                      : "bg-[#F1F4F2] text-[#829188]"
                  }`}
                >
                  {String(index + 1).padStart(2, "0")}
                </span>

                <span className="truncate text-xs font-semibold text-[#34483D]">
                  {item.name}
                </span>
              </div>

              <div className="shrink-0 text-right">
                <strong
                  className="text-sm font-bold tabular-nums"
                  style={{ color: barColor }}
                >
                  {value.toLocaleString("id-ID")}
                  {suffix}
                </strong>
              </div>
            </div>

            <div className="ml-[38px] h-2.5 overflow-hidden rounded-full bg-[#EDF2EF]">
              <div
                className="h-full rounded-full transition-all duration-1000 ease-out"
                style={{
                  width: isPercentage
                    ? `${percentage}%`
                    : `${Math.min(
                        100,
                        (value /
                          Math.max(
                            1,
                            ...data.map((entry) =>
                              Number(entry.value) || 0
                            )
                          )) *
                          100
                      )}%`,
                  background: barColor,
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}


function RankedInsightBars({
  data,
  color,
}: {
  data: Point[];
  color: string;
}) {
  const sortedData = [...data]
    .sort((a, b) => Number(b.value) - Number(a.value))
    .slice(0, 10);

  const maxValue = Math.max(
    1,
    ...sortedData.map((item) => Number(item.value) || 0)
  );

  if (!sortedData.length) return <Empty />;

  return (
    <div className="space-y-2 px-4 py-3">
      {sortedData.map((item, index) => {
        const value = Number(item.value) || 0;
        const percentage = (value / maxValue) * 100;
        const isTop = index === 0;

        return (
          <div
            key={`${item.name}-${index}`}
            className={`group rounded-lg px-2.5 py-2 transition-all duration-200 ${
              isTop
                ? "bg-[#F7F9F8]"
                : "hover:bg-[#F8FAF9]"
            }`}
          >
            <div className="flex items-center gap-2.5">

              {/* RANK */}
              <span
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[10px] font-bold tabular-nums"
                style={{
                  background: isTop ? `${color}18` : "#F0F3F1",
                  color: isTop ? color : "#8A9890",
                }}
              >
                {String(index + 1).padStart(2, "0")}
              </span>

              {/* CATEGORY */}
              <div className="min-w-0 flex-1">
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <span
                    title={item.name}
                    className={`truncate text-[11px] ${
                      isTop
                        ? "font-bold text-[#263B30]"
                        : "font-medium text-[#66756D]"
                    }`}
                  >
                    {item.name}
                  </span>

                  <span
                    className={`shrink-0 text-xs tabular-nums ${
                      isTop
                        ? "font-extrabold"
                        : "font-bold text-[#52645B]"
                    }`}
                    style={{ color: isTop ? color : undefined }}
                  >
                    {value.toLocaleString("id-ID")}
                  </span>
                </div>

                {/* SLIM PROGRESS BAR */}
                <div className="h-[5px] overflow-hidden rounded-full bg-[#EAEFEC]">
                  <div
                    className="h-full rounded-full transition-all duration-700 ease-out"
                    style={{
                      width: `${percentage}%`,
                      background: isTop
                        ? color
                        : `${color}A6`,
                      minWidth: value > 0 ? "3px" : "0",
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function AgingDonut({
  aging,
  totalAging,
}: {
  aging: Point[];
  totalAging: number;
}) {
  const agingColors = [
    "#16A879",
    "#E8B44B",
    "#F28A35",
    "#D9534F",
    "#8A75C4",
  ];

  const sortedAging = [...aging].sort(
    (a, b) => Number(b.value) - Number(a.value)
  );

  const highest = sortedAging[0];

  return (
    <div className="px-4 pb-5 pt-3">
      {totalAging > 0 ? (
        <>
          {/* DONUT VISUALIZATION */}

          <div className="relative mx-auto h-[225px] w-full max-w-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <defs>
                  {aging.map((_, index) => (
                    <filter
                      key={`aging-shadow-${index}`}
                      id={`agingShadow${index}`}
                      x="-30%"
                      y="-30%"
                      width="160%"
                      height="160%"
                    >
                      <feDropShadow
                        dx="0"
                        dy="2"
                        stdDeviation="2"
                        floodOpacity="0.10"
                      />
                    </filter>
                  ))}
                </defs>

                <Pie
                  data={aging}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={68}
                  outerRadius={94}
                  paddingAngle={4}
                  cornerRadius={6}
                  stroke="none"
                  animationDuration={1000}
                >
                  {aging.map((_, index) => (
                    <Cell
                      key={`aging-cell-${index}`}
                      fill={agingColors[index % agingColors.length]}
                    />
                  ))}
                </Pie>

                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(value, name) => [
                    `${formatNumber(Number(value))} findings`,
                    name,
                  ]}
                />
              </PieChart>
            </ResponsiveContainer>

            {/* CENTER LABEL */}

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#91A097]">
                Outstanding
              </span>

              <strong className="mt-1 text-[30px] font-extrabold tracking-tight text-[#172B24]">
                {formatNumber(totalAging)}
              </strong>

              <span className="mt-0.5 text-[10px] font-medium text-[#91A097]">
                Active findings
              </span>
            </div>
          </div>

          {/* HIGHEST AGING CATEGORY */}

          {highest && (
            <div className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-[#E8EEE9] bg-[#F8FAF9] px-3 py-3">
              <div className="min-w-0">
                <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-[#91A097]">
                  Largest aging segment
                </p>

                <p className="mt-1 truncate text-xs font-bold text-[#34483D]">
                  {highest.name}
                </p>
              </div>

              <div className="shrink-0 text-right">
                <strong className="text-lg font-extrabold text-[#172B24]">
                  {(
                    (Number(highest.value) / totalAging) *
                    100
                  ).toFixed(1)}
                  %
                </strong>

                <p className="text-[10px] text-[#91A097]">
                  {formatNumber(highest.value)} findings
                </p>
              </div>
            </div>
          )}

          {/* AGING DISTRIBUTION */}

          <div className="mb-3 flex items-center justify-between">
            <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#91A097]">
              Aging distribution
            </p>

            <p className="text-[10px] text-[#A0ADA5]">
              By finding count
            </p>
          </div>

          <div className="space-y-4">
            {aging.map((item, index) => {
              const percentage =
                (Number(item.value) / totalAging) * 100;

              const color =
                agingColors[index % agingColors.length];

              return (
                <div key={`${item.name}-${index}`}>
                  <div className="mb-1.5 flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-[3px]"
                        style={{ background: color }}
                      />

                      <span className="truncate text-xs font-semibold text-[#52645B]">
                        {item.name}
                      </span>
                    </div>

                    <div className="shrink-0 text-right">
                      <strong className="text-xs font-bold text-[#34483D]">
                        {formatNumber(item.value)}
                      </strong>

                      <span className="ml-2 text-[10px] text-[#91A097]">
                        {percentage.toFixed(1)}%
                      </span>
                    </div>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-[#EDF2EF]">
                    <div
                      className="h-full rounded-full transition-all duration-1000 ease-out"
                      style={{
                        width: `${percentage}%`,
                        background: color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </>
      ) : (
        <Empty />
      )}
    </div>
  );
}


// ============================================================
// SUPPORTING DASHBOARD CHARTS
// ============================================================

export function SupportingDashboardCharts({
  aging,
  companyRate,
  category,
  section,
}: Pick<
  Props,
  "aging" | "companyRate" | "category" | "section"
>) {
console.log("TOTAL CATEGORY:", category.length);
console.table(category);
  
  const totalAging = aging.reduce(
    (sum, item) => sum + (Number(item.value) || 0),
    0
  );

  return (
    <section className="command-support-grid">
      
{/* AGING OUTSTANDING */}

<Panel
  title="Aging outstanding"
  note="Outstanding finding age distribution"
>
  <AgingDonut
    aging={aging}
    totalAging={totalAging}
  />

</Panel>
      

{/* CONTRACTOR CLOSURE RATE */}


{/* CONTRACTOR CLOSURE RATE */}

<Panel
  title="Closure rate kontraktor"
  note="Contractor performance ranking"
>
  <div className="px-4 pb-4 pt-3">
    {companyRate.length > 0 ? (
      <>
        {/* CONTRACTOR RANKING */}
        <div className="space-y-1">
          {[...companyRate]
            .sort((a, b) => b.value - a.value)
            .map((item, index) => {
              const rate = Math.max(
                0,
                Math.min(100, Number(item.value) || 0)
              );

              const barColor =
                rate >= 80
                  ? "#16A879"
                  : rate >= 50
                    ? "#E8B44B"
                    : "#F28A35";

              const isTop = index === 0;

              return (
                <div
                  key={`${item.name}-${index}`}
                  className={`rounded-lg px-2.5 py-2 transition-colors ${
                    isTop
                      ? "bg-[#F7F9F8]"
                      : "hover:bg-[#F8FAF9]"
                  }`}
                >
                  <div className="flex items-center gap-2.5">

                    {/* RANK */}
                    <span
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[10px] font-bold"
                      style={{
                        background: isTop
                          ? `${barColor}18`
                          : "#F0F3F1",
                        color: isTop ? barColor : "#8A9890",
                      }}
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    {/* COMPANY DETAIL */}
                    <div className="min-w-0 flex-1">
                      <div className="mb-1.5 flex items-center justify-between gap-2">
                        <span
                          className={`truncate text-[11px] ${
                            isTop
                              ? "font-bold text-[#263B30]"
                              : "font-medium text-[#66756D]"
                          }`}
                        >
                          {item.name}
                        </span>

                        <span
                          className="shrink-0 text-xs font-extrabold tabular-nums"
                          style={{ color: barColor }}
                        >
                          {rate}%
                        </span>
                      </div>

                      {/* PROGRESS BAR */}
                      <div className="h-[5px] overflow-hidden rounded-full bg-[#EAEFEC]">
                        <div
                          className="h-full rounded-full transition-all duration-700"
                          style={{
                            width: `${rate}%`,
                            background: barColor,
                          }}
                        />
                      </div>

                      {/* FINDING DETAIL */}
                      <div className="mt-1 flex items-center justify-between">
                        <span className="text-[9px] text-[#98A49D]">
                          {item.closed ?? 0} closed
                        </span>

                        <span className="text-[9px] text-[#98A49D]">
                          {item.total ?? 0} total findings
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
        </div>

        {/* PERFORMANCE LEGEND */}
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[#EDF2EF] pt-3">
          <span className="flex items-center gap-1.5 text-[10px] text-[#71827A]">
            <i className="h-2 w-2 rounded-full bg-[#16A879]" />
            ≥ 80%
          </span>

          <span className="flex items-center gap-1.5 text-[10px] text-[#71827A]">
            <i className="h-2 w-2 rounded-full bg-[#E8B44B]" />
            50–79%
          </span>

          <span className="flex items-center gap-1.5 text-[10px] text-[#71827A]">
            <i className="h-2 w-2 rounded-full bg-[#F28A35]" />
            &lt; 50%
          </span>
        </div>
      </>
    ) : (
      <Empty />
    )}
  </div>
</Panel>
    
{/* DOMINANT CATEGORY */}

<Panel
  title="Kategori dominan"
  note="Top kategori berdasarkan jumlah temuan"
>
  <RankedInsightBars
    data={category}
    color="#F28A35"
  />
</Panel>

{/* SECTION DISTRIBUTION */}

{/* SECTION DISTRIBUTION */}

<Panel
  title="Distribusi section"
  note="Breakdown temuan berdasarkan section"
>
  {(() => {
    const sectionColors = [
      "#5278D8",
      "#36B879",
      "#F2A65A",
      "#9274D8",
      "#42A5B5",
      "#D87591",
      "#82918A",
      "#C4A64D",
    ];

    const total = section.reduce(
      (sum, item) => sum + Number(item.value || 0),
      0
    );

    const sortedSection = [...section].sort(
      (a, b) => Number(b.value) - Number(a.value)
    );

    return (
      <div className="px-4 pb-4 pt-3">
        {section.length > 0 ? (
          <div>
            {/* DONUT CHART */}
            <div className="relative mx-auto h-[240px] w-full max-w-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={section}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={72}
                    outerRadius={105}
                    paddingAngle={3}
                    cornerRadius={6}
                    stroke="none"
                    animationBegin={100}
                    animationDuration={1100}
                    animationEasing="ease-out"
                  >
                    {section.map((item, index) => (
                      <Cell
                        key={`${item.name}-${index}`}
                        fill={sectionColors[index % sectionColors.length]}
                      />
                    ))}
                  </Pie>

                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload?.length) return null;

                      const item = payload[0];
                      const value = Number(item.value || 0);
                      const percentage = total
                        ? ((value / total) * 100).toFixed(1)
                        : "0";

                      return (
                        <div className="rounded-xl border border-[#E8EEEA] bg-white px-3 py-2.5 shadow-xl">
                          <div className="mb-1 flex items-center gap-2">
                            <span
                              className="h-2.5 w-2.5 rounded-full"
                              style={{ background: item.payload.fill }}
                            />
                            <span className="max-w-[160px] truncate text-[11px] font-semibold text-[#53645A]">
                              {item.name}
                            </span>
                          </div>

                          <div className="text-lg font-extrabold text-[#263B30]">
                            {value.toLocaleString("id-ID")}
                          </div>

                          <div className="text-[10px] text-[#94A198]">
                            {percentage}% dari total temuan
                          </div>
                        </div>
                      );
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>

              {/* CENTER LABEL */}
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-[10px] font-semibold uppercase tracking-[1.5px] text-[#98A69E]">
                  Total Finding
                </span>

                <span className="mt-1 text-[30px] font-extrabold tracking-tight text-[#263B30]">
                  {total.toLocaleString("id-ID")}
                </span>

                <span className="mt-0.5 text-[10px] font-medium text-[#A0AAA4]">
                  All sections
                </span>
              </div>
            </div>

            {/* SECTION DATA */}
            <div className="mt-3 border-t border-[#EDF2EF] pt-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-[1.2px] text-[#829188]">
                  Section Breakdown
                </span>

                <span className="text-[10px] font-medium text-[#A0AAA4]">
                  {section.length} sections
                </span>
              </div>

              <div className="space-y-3">
                {sortedSection.map((item) => {
                  const originalIndex = section.findIndex(
                    (sectionItem) => sectionItem.name === item.name
                  );

                  const color =
                    sectionColors[
                      (originalIndex >= 0 ? originalIndex : 0) %
                        sectionColors.length
                    ];

                  const value = Number(item.value) || 0;
                  const percentage = total
                    ? (value / total) * 100
                    : 0;

                  return (
                    <div key={item.name}>
                      <div className="mb-1.5 flex items-center justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-2">
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-[3px]"
                            style={{ background: color }}
                          />

                          <span
                            title={item.name}
                            className="truncate text-[11px] font-medium text-[#53645A]"
                          >
                            {item.name}
                          </span>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          <span className="text-[10px] tabular-nums text-[#98A69E]">
                            {percentage.toFixed(1)}%
                          </span>

                          <span className="min-w-[32px] text-right text-[11px] font-bold tabular-nums text-[#34483D]">
                            {value.toLocaleString("id-ID")}
                          </span>
                        </div>
                      </div>

                      <div className="h-[5px] overflow-hidden rounded-full bg-[#EDF1EE]">
                        <div
                          className="h-full rounded-full transition-all duration-700"
                          style={{
                            width: `${percentage}%`,
                            background: color,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          <Empty />
        )}
      </div>
    );
  })()}
</Panel>

    </section>
  );
}
