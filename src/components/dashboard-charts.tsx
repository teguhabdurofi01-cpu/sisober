
"use client";

import { useMemo } from "react";
import type { ReactNode } from "react";

import {
  Area,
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
  open: "#ff913d",
  closed: "#36b879",
  grid: "#94a39c",
  text: "#87958f",
  orange: "#f47a20",
  green: "#65b96f",
  yellow: "#efb83f",
};

const TOOLTIP_STYLE = {
  background: "#ffffff",
  border: "1px solid #d8dfdc",
  borderRadius: 7,
  color: "#17231f",
  boxShadow: "0 18px 40px rgba(25,55,42,.14)",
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
// PRIMARY DASHBOARD CHARTS
// ============================================================

export function PrimaryDashboardCharts({
  monthly,
  repeatUnits,
}: Pick<Props, "monthly" | "repeatUnits">) {
  // ----------------------------------------------------------
  // MONTHLY TOTALS
  // ----------------------------------------------------------

  const monthlyOpen = useMemo(
    () => monthly.reduce((sum, item) => sum + item.open, 0),
    [monthly]
  );

  const monthlyClosed = useMemo(
    () => monthly.reduce((sum, item) => sum + item.closed, 0),
    [monthly]
  );

  // ----------------------------------------------------------
  // CHART DATA
  // ----------------------------------------------------------

  const chartData = useMemo(
    () =>
      monthly.flatMap((item, index) => [
        {
          x: index * 2,
          month: item.name,
          status: "Close",
          value: item.closed,
        },
        {
          x: index * 2 + 1,
          month: item.name,
          status: "Open",
          value: item.open,
        },
      ]),
    [monthly]
  );

  const monthTicks = useMemo(
    () => monthly.map((_, index) => index * 2 + 0.5),
    [monthly]
  );

  // ----------------------------------------------------------
  // REPEATED UNIT
  // ----------------------------------------------------------

  const maxOutstanding = Math.max(
    1,
    ...repeatUnits.map((item) => item.outstanding)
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
  note="Monthly finding performance and resolution trends"
  className="command-primary-chart"
>
  <div className="space-y-5">

    {/* SUMMARY */}

    <div className="grid grid-cols-2 gap-3">

      <div className="rounded-xl border border-orange-500/15 bg-orange-500/[0.06] p-3">
        <p className="text-xs text-[#87958f]">
          Open Findings
        </p>
        <div className="mt-1 flex items-center justify-between">
          <strong className="text-2xl font-bold text-[#f47a20]">
            {monthlyOpen}
          </strong>
          <span className="rounded-lg bg-orange-500/10 p-2 text-[#f47a20]">
            <icon name="alert-circle" />
          </span>
        </div>
      </div>

      <div className="rounded-xl border border-emerald-500/15 bg-emerald-500/[0.06] p-3">
        <p className="text-xs text-[#87958f]">
          Closed Findings
        </p>
        <div className="mt-1 flex items-center justify-between">
          <strong className="text-2xl font-bold text-[#36b879]">
            {monthlyClosed}
          </strong>
          <span className="rounded-lg bg-emerald-500/10 p-2 text-[#36b879]">
            <icon name="check-circle" />
          </span>
        </div>
      </div>

    </div>

    {/* CHART */}

    <div className="h-[320px] lg:h-[370px]">

      {monthly.length > 0 ? (

        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={monthly}
            margin={{
              top: 20,
              right: 15,
              left: -18,
              bottom: 5,
            }}
          >

            <defs>

              <linearGradient
                id="closeAreaGradient"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="0%" stopColor="#36b879" stopOpacity={0.24} />
                <stop offset="95%" stopColor="#36b879" stopOpacity={0} />
              </linearGradient>

              <linearGradient
                id="openAreaGradient"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="0%" stopColor="#ff913d" stopOpacity={0.18} />
                <stop offset="95%" stopColor="#ff913d" stopOpacity={0} />
              </linearGradient>

            </defs>

            <CartesianGrid
              stroke="#94a39c"
              strokeOpacity={0.13}
              strokeDasharray="3 6"
              vertical={false}
            />

            <XAxis
              dataKey="name"
              axisLine={false}
              tickLine={false}
              dy={12}
              tick={{
                fill: "#87958f",
                fontSize: 11,
                fontWeight: 600,
              }}
            />

            <YAxis
              axisLine={false}
              tickLine={false}
              allowDecimals={false}
              width={38}
              tick={{
                fill: "#87958f",
                fontSize: 10,
              }}
            />

            <Tooltip
              cursor={{
                stroke: "#94a39c",
                strokeDasharray: "4 5",
                strokeOpacity: 0.5,
              }}
              contentStyle={{
                background: "rgba(19,32,27,0.96)",
                border: "1px solid rgba(119,224,160,0.2)",
                borderRadius: 14,
                padding: "12px 16px",
                boxShadow: "0 15px 40px rgba(0,0,0,0.2)",
              }}
              labelStyle={{
                color: "#a9c6b5",
                fontWeight: 700,
                marginBottom: 8,
              }}
              itemStyle={{
                color: "#ffffff",
                fontSize: 12,
                fontWeight: 600,
              }}
            />

            {/* CLOSE AREA */}

            <Area
              type="monotone"
              dataKey="closed"
              stroke="none"
              fill="url(#closeAreaGradient)"
              isAnimationActive={false}
            />

            {/* OPEN AREA */}

            <Area
              type="monotone"
              dataKey="open"
              stroke="none"
              fill="url(#openAreaGradient)"
              isAnimationActive={false}
            />

            {/* CLOSE LINE */}

            <Line
              type="monotone"
              dataKey="closed"
              name="Close"
              stroke="#36b879"
              strokeWidth={3.5}
              strokeLinecap="round"
              dot={{
                r: 4,
                fill: "#36b879",
                stroke: "#ffffff",
                strokeWidth: 2,
              }}
              activeDot={{
                r: 7,
                fill: "#36b879",
                stroke: "#ffffff",
                strokeWidth: 3,
              }}
              animationDuration={1200}
              animationEasing="ease-out"
            />

            {/* OPEN LINE */}

            <Line
              type="monotone"
              dataKey="open"
              name="Open"
              stroke="#ff913d"
              strokeWidth={3.5}
              strokeLinecap="round"
              dot={{
                r: 4,
                fill: "#ff913d",
                stroke: "#ffffff",
                strokeWidth: 2,
              }}
              activeDot={{
                r: 7,
                fill: "#ff913d",
                stroke: "#ffffff",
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

    {/* LEGEND */}

    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">

      <div className="flex items-center gap-5">

        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#ff913d]" />
          <span className="text-xs font-medium text-[#87958f]">
            Open
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#36b879]" />
          <span className="text-xs font-medium text-[#87958f]">
            Close
          </span>
        </div>

      </div>

      <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#87958f]">
        Monthly Performance
      </span>

    </div>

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

      {/* ================================================== */}
      {/* CONTRACTOR CLOSURE RATE */}
      {/* ================================================== */}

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
            color={COLORS.orange}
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
            color={COLORS.yellow}
          />
        </div>
      </Panel>
    </section>
  );
}
