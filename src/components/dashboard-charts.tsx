
"use client";

import type { ReactNode } from "react";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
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
    value?: number | string;
  }>;
  label?: string | number;
}) {
  if (!active || !payload?.length) return null;

  const open = Number(
    payload.find((item) => item.dataKey === "open")?.value ?? 0
  );

  const closed = Number(
    payload.find((item) => item.dataKey === "closed")?.value ?? 0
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
            <AreaChart
              data={monthly}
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
                dataKey="open"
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
                connectNulls
                isAnimationActive
                animationDuration={1200}
                animationEasing="ease-out"
              />
            </AreaChart>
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
  if (!data.length) {
    return <Empty />;
  }

  const maxValue = Math.max(
    1,
    ...data.map((item) => Number(item.value) || 0)
  );

  const isPercentage = suffix === "%";

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart
        data={data}
        layout="vertical"
        margin={{
          left: 0,
          right: 32,
          top: 5,
          bottom: 0,
        }}
        barCategoryGap="28%"
      >
        <CartesianGrid
          stroke={COLORS.grid}
          strokeDasharray="4 5"
          horizontal={false}
        />

        <XAxis
          type="number"
          domain={isPercentage ? [0, 100] : [0, "auto"]}
          allowDecimals={false}
          tick={{
            fill: COLORS.text,
            fontSize: 9,
          }}
          tickFormatter={(value) =>
            `${Number(value).toLocaleString("id-ID")}${suffix}`
          }
          axisLine={false}
          tickLine={false}
        />

        <YAxis
          type="category"
          dataKey="name"
          width={92}
          tick={{
            fill: "#52645B",
            fontSize: 10,
            fontWeight: 500,
          }}
          axisLine={false}
          tickLine={false}
        />

        <Tooltip
          cursor={{ fill: "#F3F7F4" }}
          contentStyle={tooltipStyle}
          formatter={(value) => [
            `${formatNumber(Number(value))}${suffix}`,
            suffix === "%" ? "Closure rate" : "Temuan",
          ]}
          labelStyle={{
            color: COLORS.dark,
            fontWeight: 700,
            fontSize: 12,
            marginBottom: 5,
          }}
        />

        <Bar
          dataKey="value"
          name="Temuan"
          fill={color}
          background={{
            fill: "#F0F4F1",
            radius: 8,
          }}
          radius={[0, 8, 8, 0]}
          maxBarSize={19}
          isAnimationActive
          animationDuration={900}
          animationEasing="ease-out"
        >
          {data.map((item, index) => (
            <Cell
              key={`${item.name}-${index}`}
              fill={color}
              fillOpacity={
                1 - (index / Math.max(data.length, 1)) * 0.28
              }
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

// ============================================================
// AGING DONUT
// ============================================================

function AgingDonut({
  aging,
  totalAging,
}: {
  aging: Point[];
  totalAging: number;
}) {
  return (
    <>
      <div className="mini-chart-wrap">
        {totalAging > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={aging}
                dataKey="value"
                nameKey="name"
                innerRadius="61%"
                outerRadius="84%"
                paddingAngle={3}
                cornerRadius={5}
                stroke="none"
                animationDuration={1000}
              >
                {aging.map((_, index) => (
                  <Cell
                    key={`aging-${index}`}
                    fill={palette[index % palette.length]}
                  />
                ))}
              </Pie>

              <Tooltip
                contentStyle={tooltipStyle}
                formatter={(value, name) => [
                  formatNumber(Number(value)),
                  name,
                ]}
              />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <Empty />
        )}

        <div className="donut-total">
          <b>{formatNumber(totalAging)}</b>
          <span>aktif</span>
        </div>
      </div>

      <div className="mini-legend">
        {aging.map((item, index) => {
          const percentage =
            totalAging > 0
              ? (item.value / totalAging) * 100
              : 0;

          return (
            <span key={item.name}>
              <i
                style={{
                  background: palette[index % palette.length],
                }}
              />

              {item.name}

              <b>
                {formatNumber(item.value)}
                <small className="ml-1 font-normal text-[#91A097]">
                  ({percentage.toFixed(0)}%)
                </small>
              </b>
            </span>
          );
        })}
      </div>
    </>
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
  const totalAging = aging.reduce(
    (sum, item) => sum + (Number(item.value) || 0),
    0
  );

  return (
    <section className="command-support-grid">
      {/* AGING OUTSTANDING */}

      <Panel
        title="Aging outstanding"
        note="Distribusi umur temuan aktif"
      >
        <AgingDonut
          aging={aging}
          totalAging={totalAging}
        />
      </Panel>

      {/* CONTRACTOR CLOSURE RATE */}

      <Panel
        title="Closure rate kontraktor"
        note={`${companyRate.length} kontraktor · persentase penyelesaian temuan`}
      >
        <div
          style={{
            height: `${Math.max(
              220,
              companyRate.length * 38
            )}px`,
          }}
          className="px-2 pb-3 pt-2"
        >
          <HorizontalBars
            data={companyRate}
            suffix="%"
            color="#16A879"
          />
        </div>
      </Panel>

      {/* DOMINANT CATEGORY */}

      <Panel
        title="Kategori dominan"
        note="Kategori dengan jumlah temuan tertinggi"
      >
        <div className="h-[230px] px-2 pb-3 pt-2">
          <HorizontalBars
            data={category.slice(0, 6)}
            color="#F28A35"
          />
        </div>
      </Panel>

      {/* SECTION DISTRIBUTION */}

      <Panel
        title="Distribusi section"
        note="Sebaran temuan berdasarkan section"
      >
        <div className="h-[230px] px-2 pb-3 pt-2">
          <HorizontalBars
            data={section.slice(0, 6)}
            color="#6385D8"
          />
        </div>
      </Panel>
    </section>
  );
}
