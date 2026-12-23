
"use client";

import type { ReactNode } from "react";

import {
  Area,
  AreaChart,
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
// MONTHLY RESOLUTION TOOLTIP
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
    <div className="min-w-[180px] rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-xl">
      <p className="mb-3 border-b border-slate-100 pb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
        {label}
      </p>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-8">
          <span className="flex items-center gap-2 text-sm text-slate-500">
            <span className="h-2 w-2 rounded-full bg-orange-500" />
            Open
          </span>

          <span className="text-sm font-bold text-orange-600">
            {open.toLocaleString("id-ID")}
          </span>
        </div>

        <div className="flex items-center justify-between gap-8">
          <span className="flex items-center gap-2 text-sm text-slate-500">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Close
          </span>

          <span className="text-sm font-bold text-emerald-600">
            {closed.toLocaleString("id-ID")}
          </span>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// MONTHLY RESOLUTION FLOW
// ============================================================

function MonthlyResolutionFlow({
  monthly,
}: {
  monthly: MonthlyPoint[];
}) {
  const totalOpen = monthly.reduce(
    (sum, item) => sum + Number(item.open || 0),
    0
  );

  const totalClosed = monthly.reduce(
    (sum, item) => sum + Number(item.closed || 0),
    0
  );

  const totalRecords = totalOpen + totalClosed;

  const closeShare =
    totalRecords > 0
      ? (totalClosed / totalRecords) * 100
      : 0;

  return (
    <section className="command-panel command-primary-chart">
      <div className="command-panel-head">
        <div>
          <h3>Monthly Resolution Flow</h3>
          <p>
            Monthly overview of finding Open and Close performance
          </p>
        </div>
      </div>

      {/* KPI SUMMARY */}

      <div className="grid grid-cols-1 gap-3 px-5 pb-4 sm:grid-cols-3">
        <div className="rounded-xl border border-orange-100 bg-orange-50/70 p-3">
          <p className="text-xs font-medium text-orange-700">
            Total Open
          </p>

          <p className="mt-1 text-xl font-bold text-orange-600">
            {totalOpen.toLocaleString("id-ID")}
          </p>

          <p className="mt-1 text-[10px] text-orange-600/70">
            Open findings
          </p>
        </div>

        <div className="rounded-xl border border-emerald-100 bg-emerald-50/70 p-3">
          <p className="text-xs font-medium text-emerald-700">
            Total Close
          </p>

          <p className="mt-1 text-xl font-bold text-emerald-600">
            {totalClosed.toLocaleString("id-ID")}
          </p>

          <p className="mt-1 text-[10px] text-emerald-600/70">
            Closed findings
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
          <p className="text-xs font-medium text-slate-500">
            Close Share
          </p>

          <p className="mt-1 text-xl font-bold text-slate-800">
            {closeShare.toFixed(1)}%
          </p>

          <p className="mt-1 text-[10px] text-slate-400">
            From total records
          </p>
        </div>
      </div>

      {/* AREA CHART */}

      <div className="h-[280px] w-full px-3 pb-4">
        {monthly.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={monthly}
              margin={{
                top: 12,
                right: 18,
                left: -18,
                bottom: 0,
              }}
            >
              <defs>
                <linearGradient
                  id="closeGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor={COLORS.closed}
                    stopOpacity={0.28}
                  />

                  <stop
                    offset="95%"
                    stopColor={COLORS.closed}
                    stopOpacity={0.015}
                  />
                </linearGradient>
              </defs>

              <CartesianGrid
                stroke="#E9EEF2"
                strokeDasharray="4 5"
                vertical={false}
              />

              <XAxis
                dataKey="name"
                axisLine={false}
                tickLine={false}
                tick={{
                  fill: "#94A3B8",
                  fontSize: 11,
                }}
                dy={10}
              />

              <YAxis
                domain={[0, "auto"]}
                allowDecimals={false}
                axisLine={false}
                tickLine={false}
                tick={{
                  fill: "#94A3B8",
                  fontSize: 10,
                }}
                tickFormatter={(value) =>
                  Number(value).toLocaleString("id-ID")
                }
                width={42}
              />

              <Tooltip
                content={<MonthlyResolutionTooltip />}
                cursor={{
                  stroke: "#CBD5E1",
                  strokeDasharray: "4 4",
                }}
              />

              {/* CLOSE AREA */}

              <Area
                type="monotone"
                dataKey="closed"
                name="Close"
                stroke={COLORS.closed}
                strokeWidth={3}
                fill="url(#closeGradient)"
                activeDot={{
                  r: 6,
                  stroke: "#FFFFFF",
                  strokeWidth: 3,
                }}
                dot={{
                  r: 3,
                  fill: COLORS.closed,
                  stroke: "#FFFFFF",
                  strokeWidth: 2,
                }}
                animationDuration={1000}
              />

              {/* OPEN LINE */}

              <Line
                type="monotone"
                dataKey="open"
                name="Open"
                stroke={COLORS.open}
                strokeWidth={2.5}
                strokeLinecap="round"
                dot={{
                  r: 4,
                  fill: COLORS.open,
                  stroke: "#FFFFFF",
                  strokeWidth: 2,
                }}
                activeDot={{
                  r: 6,
                  stroke: "#FFFFFF",
                  strokeWidth: 3,
                }}
                animationDuration={1000}
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <Empty />
        )}
      </div>

      {/* LEGEND */}

      <div className="flex flex-wrap items-center justify-center gap-6 border-t border-slate-100 px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
          <span className="text-xs font-medium text-slate-500">
            Close
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
          <span className="text-xs font-medium text-slate-500">
            Open
          </span>
        </div>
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
      {/* OPEN VS CLOSE */}

      <MonthlyResolutionFlow monthly={monthly} />

      {/* REPEATED UNITS */}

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
      {/* AGING OUTSTANDING */}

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

      {/* CONTRACTOR CLOSURE RATE */}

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

      {/* DOMINANT CATEGORY */}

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

      {/* SECTION DISTRIBUTION */}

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
