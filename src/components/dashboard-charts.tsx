
"use client";

import type { ReactNode } from "react";

import {
  LineChart,
  Line,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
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
// CONSTANTS
// ============================================================

const COLORS = {
  open: "#F47A20",
  closed: "#36B879",
  grid: "#DCE5E0",
  text: "#71817A",
  dark: "#17231F",
};

const tooltipStyle = {
  background: "#FFFFFF",
  border: "1px solid #D8DFDC",
  borderRadius: 12,
  color: COLORS.dark,
  boxShadow: "0 12px 32px rgba(25,55,42,.12)",
};

const palette = [
  "#F47A20",
  "#65B96F",
  "#EFB83F",
  "#7F78A8",
  "#D95649",
];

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
    <div className="grid h-full min-h-[120px] place-items-center text-xs text-[#87958F]">
      Belum ada data pada cakupan ini.
    </div>
  );
}

// ============================================================
// MONTHLY TOOLTIP
// ============================================================

function MonthlyTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{
    name?: string;
    value?: number | string;
    color?: string;
  }>;
  label?: string | number;
}) {
  if (!active || !payload?.length) {
    return null;
  }

  const openValue = Number(
    payload.find((item) => item.name === "Open")?.value ?? 0
  );

  const closedValue = Number(
    payload.find((item) => item.name === "Close")?.value ?? 0
  );

  return (
    <div className="min-w-[170px] rounded-xl border border-[#DCE5E0] bg-white p-3 shadow-xl">
      <p className="mb-3 border-b border-[#EDF1EF] pb-2 text-xs font-bold text-[#52625B]">
        {label}
      </p>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-5">
          <span className="flex items-center gap-2 text-xs text-[#71817A]">
            <span className="h-2.5 w-2.5 rounded-full bg-[#F47A20]" />
            Open
          </span>

          <strong className="text-sm font-bold text-[#F47A20]">
            {openValue.toLocaleString("id-ID")}
          </strong>
        </div>

        <div className="flex items-center justify-between gap-5">
          <span className="flex items-center gap-2 text-xs text-[#71817A]">
            <span className="h-2.5 w-2.5 rounded-full bg-[#36B879]" />
            Close
          </span>

          <strong className="text-sm font-bold text-[#36B879]">
            {closedValue.toLocaleString("id-ID")}
          </strong>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// PRIMARY DASHBOARD CHARTS
// ============================================================

export function PrimaryDashboardCharts({
  monthly,
  repeatUnits,
}: Pick<Props, "monthly" | "repeatUnits">) {
  // ----------------------------------------------------------
  // MONTHLY TOTALS
  // ----------------------------------------------------------

  const monthlyOpen = monthly.reduce(
    (sum, point) => sum + point.open,
    0
  );

  const monthlyClosed = monthly.reduce(
    (sum, point) => sum + point.closed,
    0
  );

  // ----------------------------------------------------------
  // REPEATED UNIT PROCESSING
  // ----------------------------------------------------------

  const maxOutstanding = Math.max(
    1,
    ...repeatUnits.map((unit) => unit.outstanding)
  );

  // ----------------------------------------------------------
  // RENDER
  // ----------------------------------------------------------

  return (
    <>
      {/* ================================================== */}
      {/* OPEN VS CLOSE */}
      {/* ================================================== */}

      <Panel
        title="Open vs Close"
        note="Perbandingan temuan terbuka dan terselesaikan berdasarkan bulan"
        className="command-primary-chart"
      >
        <div className="relative">
          <div className="h-[310px] lg:h-[350px]">
            {monthly.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={monthly}
                  margin={{
                    top: 24,
                    right: 20,
                    left: -18,
                    bottom: 8,
                  }}
                >
                  <defs>
                    <linearGradient
                      id="openLineGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor={COLORS.open}
                        stopOpacity={0.18}
                      />
                      <stop
                        offset="100%"
                        stopColor={COLORS.open}
                        stopOpacity={0}
                      />
                    </linearGradient>

                    <linearGradient
                      id="closeLineGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor={COLORS.closed}
                        stopOpacity={0.18}
                      />
                      <stop
                        offset="100%"
                        stopColor={COLORS.closed}
                        stopOpacity={0}
                      />
                    </linearGradient>
                  </defs>

                  {/* GRID */}

                  <CartesianGrid
                    stroke={COLORS.grid}
                    strokeDasharray="3 6"
                    vertical={false}
                  />

                  {/* MONTH AXIS */}

                  <XAxis
                    dataKey="name"
                    tick={{
                      fill: COLORS.text,
                      fontSize: 11,
                      fontWeight: 600,
                    }}
                    axisLine={false}
                    tickLine={false}
                    dy={12}
                    interval="preserveStartEnd"
                  />

                  {/* VALUE AXIS */}

                  <YAxis
                    tick={{
                      fill: COLORS.text,
                      fontSize: 10,
                    }}
                    axisLine={false}
                    tickLine={false}
                    allowDecimals={false}
                    domain={[0, "auto"]}
                    width={38}
                    tickFormatter={(value) =>
                      Number(value).toLocaleString("id-ID")
                    }
                  />

                  {/* TOOLTIP */}

                  <Tooltip
                    content={<MonthlyTooltip />}
                    cursor={{
                      stroke: "#9BAAA3",
                      strokeWidth: 1,
                      strokeDasharray: "4 5",
                    }}
                  />

                  {/* OPEN LINE */}

                  <Line
                    type="monotone"
                    dataKey="open"
                    name="Open"
                    stroke={COLORS.open}
                    strokeWidth={3}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    dot={{
                      r: 4,
                      fill: "#FFFFFF",
                      stroke: COLORS.open,
                      strokeWidth: 2.5,
                    }}
                    activeDot={{
                      r: 7,
                      fill: COLORS.open,
                      stroke: "#FFFFFF",
                      strokeWidth: 3,
                    }}
                    isAnimationActive
                    animationDuration={1000}
                    animationEasing="ease-out"
                  />

                  {/* CLOSE LINE */}

                  <Line
                    type="monotone"
                    dataKey="closed"
                    name="Close"
                    stroke={COLORS.closed}
                    strokeWidth={3}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    dot={{
                      r: 4,
                      fill: "#FFFFFF",
                      stroke: COLORS.closed,
                      strokeWidth: 2.5,
                    }}
                    activeDot={{
                      r: 7,
                      fill: COLORS.closed,
                      stroke: "#FFFFFF",
                      strokeWidth: 3,
                    }}
                    isAnimationActive
                    animationDuration={1200}
                    animationEasing="ease-out"
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <Empty />
            )}
          </div>
        </div>

        {/* LEGEND AND TOTALS */}

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#EDF1EF] pt-4">
          <div className="flex flex-wrap items-center gap-6">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#F47A20] shadow-[0_0_9px_rgba(244,122,32,0.35)]" />

              <span className="text-xs font-medium text-[#87958F]">
                Open
              </span>

              <strong className="text-sm font-bold text-[#F47A20]">
                {monthlyOpen.toLocaleString("id-ID")}
              </strong>
            </div>

            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#36B879] shadow-[0_0_9px_rgba(54,184,121,0.35)]" />

              <span className="text-xs font-medium text-[#87958F]">
                Close
              </span>

              <strong className="text-sm font-bold text-[#36B879]">
                {monthlyClosed.toLocaleString("id-ID")}
              </strong>
            </div>
          </div>

          <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#87958F]">
            Monthly Performance
          </span>
        </div>
      </Panel>

      {/* ================================================== */}
      {/* REPEATED UNITS */}
      {/* ================================================== */}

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

                  <strong>{item.outstanding}</strong>
                </div>

                <p>
                  {item.company} · terakhir {item.last}
                </p>

                <div className="repeat-track">
                  <i
                    style={{
                      width: `${Math.max(
                        8,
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
  color = "#65B96F",
  suffix = "",
}: {
  data: Point[];
  color?: string;
  suffix?: string;
}) {
  if (!data.length) {
    return <Empty />;
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart
        data={data}
        layout="vertical"
        margin={{
          left: 0,
          right: 30,
          top: 4,
          bottom: 0,
        }}
      >
        <CartesianGrid
          stroke="#DCE3E0"
          strokeDasharray="3 5"
          horizontal={false}
        />

        <XAxis
          type="number"
          tick={{
            fill: "#6F7E79",
            fontSize: 9,
          }}
          axisLine={false}
          tickLine={false}
        />

        <YAxis
          type="category"
          dataKey="name"
          width={86}
          tick={{
            fill: "#35443F",
            fontSize: 9,
          }}
          axisLine={false}
          tickLine={false}
        />

        <Tooltip
          contentStyle={tooltipStyle}
          itemStyle={{
            color: "#17231F",
          }}
        />

        <Bar
          dataKey="value"
          name={suffix ? `Nilai ${suffix}` : "Temuan"}
          fill={color}
          radius={[0, 4, 4, 0]}
          maxBarSize={17}
          label={{
            position: "right",
            fill: "#35443F",
            fontSize: 9,
            formatter: (value: unknown) =>
              `${value}${suffix}`,
          }}
        />
      </BarChart>
    </ResponsiveContainer>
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
    (sum, item) => sum + item.value,
    0
  );

  return (
    <section className="command-support-grid">
      {/* ================================================== */}
      {/* AGING OUTSTANDING */}
      {/* ================================================== */}

      <Panel
        title="Aging outstanding"
        note="Umur temuan aktif"
      >
        <div className="mini-chart-wrap">
          {totalAging > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={aging}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={42}
                  outerRadius={66}
                  paddingAngle={2}
                >
                  {aging.map((_, index) => (
                    <Cell
                      key={index}
                      fill={
                        palette[
                          (index + 2) % palette.length
                        ]
                      }
                    />
                  ))}
                </Pie>

                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <Empty />
          )}

          <div className="donut-total">
            <b>{totalAging.toLocaleString("id-ID")}</b>
            <span>aktif</span>
          </div>
        </div>

        <div className="mini-legend">
          {aging.map((item, index) => (
            <span key={item.name}>
              <i
                style={{
                  background:
                    palette[
                      (index + 2) % palette.length
                    ],
                }}
              />

              {item.name}

              <b>{item.value}</b>
            </span>
          ))}
        </div>
      </Panel>

      {/* ================================================== */}
      {/* CONTRACTOR CLOSURE RATE */}
      {/* ================================================== */}

      <Panel
        title="Closure rate kontraktor"
        note={`${companyRate.length} kontraktor · selesai terhadap seluruh temuan`}
      >
        <div
          style={{
            height: `${Math.max(
              205,
              companyRate.length * 34
            )}px`,
          }}
        >
          <HorizontalBars
            data={companyRate}
            suffix="%"
          />
        </div>
      </Panel>

      {/* ================================================== */}
      {/* DOMINANT CATEGORY */}
      {/* ================================================== */}

      <Panel
        title="Kategori dominan"
        note="Sumber temuan terbesar"
      >
        <div className="h-[205px]">
          <HorizontalBars
            data={category.slice(0, 6)}
            color="#F47A20"
          />
        </div>
      </Panel>

      {/* ================================================== */}
      {/* SECTION DISTRIBUTION */}
      {/* ================================================== */}

      <Panel
        title="Distribusi section"
        note="Sebaran area hauling"
      >
        <div className="h-[205px]">
          <HorizontalBars
            data={section.slice(0, 6)}
            color="#EFB83F"
          />
        </div>
      </Panel>
    </section>
  );
}
