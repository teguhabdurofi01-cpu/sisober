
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
    <div className="min-w-[170px] rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-xl">
      <p className="mb-3 border-b border-slate-100 pb-2 text-xs font-bold text-slate-600">
        {label}
      </p>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-8">
          <span className="flex items-center gap-2 text-xs text-slate-500">
            <span className="h-2 w-2 rounded-full bg-orange-500" />
            Open
          </span>
          <strong className="text-sm text-orange-600">
            {open.toLocaleString("id-ID")}
          </strong>
        </div>

        <div className="flex items-center justify-between gap-8">
          <span className="flex items-center gap-2 text-xs text-slate-500">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Close
          </span>
          <strong className="text-sm text-emerald-600">
            {closed.toLocaleString("id-ID")}
          </strong>
        </div>
      </div>
    </div>
  );
}

function MonthlyResolutionFlow({
  monthly,
}: {
  monthly: MonthlyPoint[];
}) {
  return (
    <section className="command-panel command-primary-chart">
      <div className="command-panel-head">
        <div>
          <h3>Open vs Close</h3>
          <p>Monthly finding resolution trend</p>
        </div>
      </div>

      <div className="h-[310px] w-full px-3 pb-3 lg:h-[350px]">
        {monthly.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={monthly}
              margin={{
                top: 18,
                right: 20,
                left: -18,
                bottom: 5,
              }}
            >
              <defs>
                <linearGradient
                  id="monthlyCloseGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor="#36B879"
                    stopOpacity={0.30}
                  />
                  <stop
                    offset="100%"
                    stopColor="#36B879"
                    stopOpacity={0.015}
                  />
                </linearGradient>
              </defs>

              <CartesianGrid
                stroke="#DCE5E0"
                strokeDasharray="3 6"
                vertical={false}
              />

              <XAxis
                dataKey="name"
                axisLine={false}
                tickLine={false}
                tick={{
                  fill: "#71817A",
                  fontSize: 11,
                  fontWeight: 500,
                }}
                dy={10}
                interval="preserveStartEnd"
              />

              <YAxis
                domain={[0, "auto"]}
                allowDecimals={false}
                axisLine={false}
                tickLine={false}
                tick={{
                  fill: "#71817A",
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
                  stroke: "#94A3B8",
                  strokeDasharray: "4 5",
                }}
              />

              {/* CLOSE AREA */}

              <Area
                type="monotone"
                dataKey="closed"
                name="Close"
                stroke="#36B879"
                strokeWidth={3}
                fill="url(#monthlyCloseGradient)"
                dot={{
                  r: 3,
                  fill: "#36B879",
                  stroke: "#FFFFFF",
                  strokeWidth: 2,
                }}
                activeDot={{
                  r: 7,
                  fill: "#36B879",
                  stroke: "#FFFFFF",
                  strokeWidth: 3,
                }}
                animationDuration={1000}
              />

              {/* OPEN LINE */}

              <Line
                type="monotone"
                dataKey="open"
                name="Open"
                stroke="#F47A20"
                strokeWidth={2.5}
                strokeLinecap="round"
                strokeLinejoin="round"
                dot={{
                  r: 4,
                  fill: "#F47A20",
                  stroke: "#FFFFFF",
                  strokeWidth: 2,
                }}
                activeDot={{
                  r: 7,
                  fill: "#F47A20",
                  stroke: "#FFFFFF",
                  strokeWidth: 3,
                }}
                animationDuration={1200}
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <Empty />
        )}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-6 border-t border-[#EDF1EF] px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#36B879]" />
          <span className="text-xs font-medium text-[#71817A]">
            Close
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#F47A20]" />
          <span className="text-xs font-medium text-[#71817A]">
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
