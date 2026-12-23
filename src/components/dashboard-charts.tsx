
"use client";

import { useMemo } from "react";
import type { ReactNode } from "react";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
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

const PALETTE = [
  "#f47a20",
  "#65b96f",
  "#efb83f",
  "#7f78a8",
  "#d95649",
];

const COLORS = {
  open: "#F59E0B",
  closed: "#10B981",
  grid: "#E8EEEB",
  text: "#87958f",
  orange: "#f47a20",
  green: "#65b96f",
  yellow: "#efb83f",
};

const TOOLTIP_STYLE = {
  background: "#ffffff",
  border: "1px solid #E2E8F0",
  borderRadius: 12,
  color: "#17231f",
  boxShadow: "0 12px 30px rgba(15, 23, 42, 0.10)",
  padding: "10px 14px",
};

// ============================================================
// SHARED COMPONENTS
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

function Empty() {
  return (
    <div className="grid h-full place-items-center text-xs text-white/35">
      Belum ada data pada cakupan ini.
    </div>
  );
}

// ============================================================
// PREMIUM OPEN VS CLOSE CHART
// ============================================================

function OpenCloseChart({
  data,
}: {
  data: MonthlyPoint[];
}) {
  const monthlyOpen = useMemo(
    () => data.reduce((sum, item) => sum + item.open, 0),
    [data]
  );

  const monthlyClosed = useMemo(
    () => data.reduce((sum, item) => sum + item.closed, 0),
    [data]
  );

  const latest = data.length > 0 ? data[data.length - 1] : null;

  const formatNumber = (value: number) =>
    new Intl.NumberFormat("id-ID").format(value);

  return (
    <div className="space-y-5">
      {/* SUMMARY CARDS */}

      <div className="grid grid-cols-2 gap-3">
        <div className="group rounded-2xl border border-amber-200/70 bg-gradient-to-br from-amber-50 to-white p-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-amber-700">
              Open Findings
            </p>

            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
            </span>
          </div>

          <strong className="mt-2 block text-2xl font-bold tracking-tight text-amber-600">
            {formatNumber(monthlyOpen)}
          </strong>

          <p className="mt-1 text-[10px] text-amber-700/70">
            Total monthly open records
          </p>
        </div>

        <div className="group rounded-2xl border border-emerald-200/70 bg-gradient-to-br from-emerald-50 to-white p-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-emerald-700">
              Closed Findings
            </p>

            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
            </span>
          </div>

          <strong className="mt-2 block text-2xl font-bold tracking-tight text-emerald-600">
            {formatNumber(monthlyClosed)}
          </strong>

          <p className="mt-1 text-[10px] text-emerald-700/70">
            Total monthly closed records
          </p>
        </div>
      </div>

      {/* LATEST PERIOD */}

      {latest && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/80 px-4 py-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Latest reporting period
            </p>
            <p className="mt-0.5 text-sm font-semibold text-slate-700">
              {latest.name}
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-[10px] text-amber-600">Open</p>
              <p className="text-sm font-bold text-amber-600">
                {formatNumber(latest.open)}
              </p>
            </div>

            <div className="h-8 w-px bg-slate-200" />

            <div className="text-right">
              <p className="text-[10px] text-emerald-600">Close</p>
              <p className="text-sm font-bold text-emerald-600">
                {formatNumber(latest.closed)}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* CHART */}

      <div className="h-[300px] w-full sm:h-[340px] lg:h-[370px]">
        {data.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={data}
              margin={{
                top: 16,
                right: 12,
                left: -18,
                bottom: 5,
              }}
            >
              <defs>
                <linearGradient
                  id="sisoberCloseLine"
                  x1="0"
                  y1="0"
                  x2="1"
                  y2="0"
                >
                  <stop offset="0%" stopColor="#059669" />
                  <stop offset="100%" stopColor="#34D399" />
                </linearGradient>

                <linearGradient
                  id="sisoberOpenLine"
                  x1="0"
                  y1="0"
                  x2="1"
                  y2="0"
                >
                  <stop offset="0%" stopColor="#D97706" />
                  <stop offset="100%" stopColor="#FBBF24" />
                </linearGradient>
              </defs>

              <CartesianGrid
                vertical={false}
                stroke={COLORS.grid}
                strokeDasharray="4 6"
              />

              <XAxis
                dataKey="name"
                axisLine={false}
                tickLine={false}
                dy={12}
                tick={{
                  fill: COLORS.text,
                  fontSize: 11,
                  fontWeight: 500,
                }}
              />

              <YAxis
                domain={[0, "auto"]}
                allowDecimals={false}
                axisLine={false}
                tickLine={false}
                width={42}
                tick={{
                  fill: COLORS.text,
                  fontSize: 10,
                }}
              />

              <Tooltip
                cursor={{
                  stroke: "#CBD5E1",
                  strokeDasharray: "4 5",
                  strokeOpacity: 0.8,
                }}
                contentStyle={TOOLTIP_STYLE}
                labelStyle={{
                  color: "#64748B",
                  fontSize: 11,
                  fontWeight: 700,
                  marginBottom: 7,
                }}
                itemStyle={{
                  fontSize: 12,
                  fontWeight: 600,
                  padding: "3px 0",
                }}
                formatter={(value, name) => [
                  formatNumber(Number(value ?? 0)),
                  name === "closed" ? "Close" : "Open",
                ]}
              />

              {/* CLOSE TREND */}

              <Line
                type="monotone"
                dataKey="closed"
                name="Close"
                stroke="url(#sisoberCloseLine)"
                strokeWidth={3.5}
                strokeLinecap="round"
                strokeLinejoin="round"
                dot={{
                  r: 3.5,
                  fill: "#FFFFFF",
                  stroke: COLORS.closed,
                  strokeWidth: 2,
                }}
                activeDot={{
                  r: 7,
                  fill: COLORS.closed,
                  stroke: "#FFFFFF",
                  strokeWidth: 3,
                }}
                animationDuration={1400}
                animationEasing="ease-out"
              />

              {/* OPEN TREND */}

              <Line
                type="monotone"
                dataKey="open"
                name="Open"
                stroke="url(#sisoberOpenLine)"
                strokeWidth={2.8}
                strokeLinecap="round"
                strokeLinejoin="round"
                dot={{
                  r: 4,
                  fill: "#FFFFFF",
                  stroke: COLORS.open,
                  strokeWidth: 2,
                }}
                activeDot={{
                  r: 7,
                  fill: COLORS.open,
                  stroke: "#FFFFFF",
                  strokeWidth: 3,
                }}
                animationDuration={1200}
                animationEasing="ease-out"
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <Empty />
        )}
      </div>

      {/* LEGEND AND FOOTER */}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <div className="flex items-center gap-5">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-500 shadow-sm shadow-amber-300" />
            <span className="text-xs font-medium text-slate-500">
              Open
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 shadow-sm shadow-emerald-300" />
            <span className="text-xs font-medium text-slate-500">
              Close
            </span>
          </div>
        </div>

        <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
          Monthly Performance
        </span>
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
  return (
    <>
      <Panel
        title="Open vs Close"
        note="Monthly finding performance and resolution trends"
        className="command-primary-chart"
      >
        <OpenCloseChart data={monthly} />
      </Panel>
    </>
  );
}

// ============================================================
// HORIZONTAL BAR CHART
// ============================================================

function HorizontalBars({
  data,
  color = COLORS.green,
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
          stroke="#dce3e0"
          strokeDasharray="3 5"
          horizontal={false}
        />

        <XAxis
          type="number"
          tick={{
            fill: "#6f7e79",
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
            fill: "#35443f",
            fontSize: 9,
          }}
          axisLine={false}
          tickLine={false}
        />

        <Tooltip
          contentStyle={TOOLTIP_STYLE}
          itemStyle={{
            color: "#17231f",
          }}
        />

        <Bar
          dataKey="value"
          name={suffix ? `Nilai ${suffix}` : "Temuan"}
          fill={color}
          radius={[0, 3, 3, 0]}
          maxBarSize={17}
          label={{
            position: "right",
            fill: "#35443f",
            fontSize: 9,
            formatter: (value: unknown) => `${value}${suffix}`,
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
  const totalAging = useMemo(
    () => aging.reduce((sum, item) => sum + item.value, 0),
    [aging]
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
                  {aging.map((item, index) => (
                    <Cell
                      key={item.name}
                      fill={PALETTE[(index + 2) % PALETTE.length]}
                    />
                  ))}
                </Pie>

                <Tooltip contentStyle={TOOLTIP_STYLE} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <Empty />
          )}

          <div className="donut-total">
            <b>{totalAging}</b>
            <span>aktif</span>
          </div>
        </div>

        <div className="mini-legend">
          {aging.map((item, index) => (
            <span key={item.name}>
              <i
                style={{
                  background: PALETTE[(index + 2) % PALETTE.length],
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
            height: `${Math.max(205, companyRate.length * 34)}px`,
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
            color={COLORS.orange}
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
            color={COLORS.yellow}
          />
        </div>
      </Panel>
    </section>
  );
}
