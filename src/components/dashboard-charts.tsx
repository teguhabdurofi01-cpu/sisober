
"use client";

import { useMemo } from "react";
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
  Area,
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

const tooltipStyle = {
  background: "#ffffff",
  border: "1px solid #d8dfdc",
  borderRadius: 7,
  color: "#17231f",
  boxShadow: "0 18px 40px rgba(25,55,42,.14)",
};

const palette = [
  "#f47a20",
  "#65b96f",
  "#efb83f",
  "#7f78a8",
  "#d95649",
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

  const monthlyOpen = monthly.reduce(
    (sum, point) => sum + point.open,
    0
  );

  const monthlyClosed = monthly.reduce(
    (sum, point) => sum + point.closed,
    0
  );

  // ----------------------------------------------------------
  // CHART DATA PROCESSING
  // Close and Open are combined into one continuous series
  // ----------------------------------------------------------

  const chartData = useMemo(() => {
    return monthly.flatMap((item, index) => [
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
    ]);
  }, [monthly]);

  // Month labels centered between Close and Open
  const monthTicks = useMemo(
    () => monthly.map((_, index) => index * 2 + 0.5),
    [monthly]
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
      {/* OPEN VS CLOSE CHART */}

      <Panel
        title="Open vs Close"
        note="Status saat ini menurut bulan temuan"
        className="command-primary-chart"
      >

        

<div className="relative">
  <div className="h-[310px] lg:h-[350px]">
    {chartData.length > 0 ? (
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={chartData}
          margin={{
            left: -18,
            right: 18,
            top: 28,
            bottom: 10,
          }}
        >
          <defs>
            {/* LINE GRADIENT */}
            <linearGradient
              id="openCloseGradient"
              x1="0"
              y1="0"
              x2="1"
              y2="0"
            >
              <stop offset="0%" stopColor="#36b879" />
              <stop offset="50%" stopColor="#9be7b5" />
              <stop offset="100%" stopColor="#36b879" />
            </linearGradient>

            {/* AREA GRADIENT */}
            <linearGradient
              id="openCloseArea"
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop
                offset="0%"
                stopColor="#36b879"
                stopOpacity={0.20}
              />
              <stop
                offset="65%"
                stopColor="#36b879"
                stopOpacity={0.05}
              />
              <stop
                offset="100%"
                stopColor="#36b879"
                stopOpacity={0}
              />
            </linearGradient>
          </defs>

          {/* GRID */}
          <CartesianGrid
            stroke="#94a39c"
            strokeOpacity={0.15}
            strokeDasharray="3 6"
            vertical={false}
          />

          {/* MONTH AXIS */}
          <XAxis
            type="number"
            dataKey="x"
            domain={[
              -0.5,
              Math.max(0.5, monthly.length * 2 - 0.5),
            ]}
            ticks={monthTicks}
            tickFormatter={(value) => {
              const index = Math.floor(value / 2);
              return monthly[index]?.name ?? "";
            }}
            tick={{
              fill: "#87958f",
              fontSize: 11,
              fontWeight: 600,
            }}
            axisLine={false}
            tickLine={false}
            dy={12}
          />

          {/* VALUE AXIS */}
          <YAxis
            tick={{
              fill: "#87958f",
              fontSize: 10,
            }}
            axisLine={false}
            tickLine={false}
            allowDecimals={false}
            width={38}
          />

          {/* PREMIUM TOOLTIP */}
          <Tooltip
            cursor={{
              stroke: "#36b879",
              strokeWidth: 1,
              strokeDasharray: "4 5",
              strokeOpacity: 0.55,
            }}
            contentStyle={{
              background: "rgba(19, 32, 27, 0.96)",
              border: "1px solid rgba(119, 224, 160, 0.22)",
              borderRadius: 16,
              color: "#ffffff",
              padding: "13px 16px",
              boxShadow: "0 15px 40px rgba(0,0,0,0.24)",
              backdropFilter: "blur(14px)",
            }}
            labelStyle={{
              color: "#a9c6b5",
              fontSize: 11,
              fontWeight: 600,
              marginBottom: 7,
            }}
            itemStyle={{
              color: "#ffffff",
              fontSize: 13,
              fontWeight: 700,
            }}
            labelFormatter={(_, payload) => {
              const point = payload?.[0]?.payload;

              return point
                ? `${point.month} · ${point.status}`
                : "";
            }}
            formatter={(value, _, item) => [
              value,
              item.payload.status,
            ]}
          />

          {/* AREA FILL */}
          <Area
            type="linear"
            dataKey="value"
            stroke="none"
            fill="url(#openCloseArea)"
            connectNulls
            isAnimationActive={false}
          />

          {/* OUTER NEON GLOW */}
          <Line
            type="linear"
            dataKey="value"
            stroke="#36b879"
            strokeWidth={12}
            strokeOpacity={0.10}
            dot={false}
            activeDot={false}
            connectNulls
            isAnimationActive={false}
          />

          {/* SECONDARY GLOW */}
          <Line
            type="linear"
            dataKey="value"
            stroke="#36b879"
            strokeWidth={6}
            strokeOpacity={0.16}
            dot={false}
            activeDot={false}
            connectNulls
            isAnimationActive={false}
          />

          {/* MAIN CONTINUOUS LINE */}
          <Line
            type="linear"
            dataKey="value"
            name="Temuan"
            stroke="url(#openCloseGradient)"
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
            connectNulls
            dot={(props: any) => {
              const { cx, cy, payload } = props;

              if (cx == null || cy == null) {
                return <g />;
              }

              const isOpen = payload.status === "Open";
              const color = isOpen
                ? "#ff913d"
                : "#36b879";

              const labelY = cy + (isOpen ? 27 : -17);

              return (
                <g>
                  {/* MARKER HALO */}
                  <circle
                    cx={cx}
                    cy={cy}
                    r={11}
                    fill={color}
                    fillOpacity={0.12}
                  />

                  {/* OUTER RING */}
                  <circle
                    cx={cx}
                    cy={cy}
                    r={6}
                    fill="#ffffff"
                    fillOpacity={0.95}
                  />

                  {/* INNER POINT */}
                  <circle
                    cx={cx}
                    cy={cy}
                    r={3.8}
                    fill={color}
                  />

                  {/* VALUE BACKGROUND */}
                  <rect
                    x={cx - 13}
                    y={labelY - 10}
                    width={26}
                    height={18}
                    rx={6}
                    fill="#ffffff"
                    fillOpacity={0.92}
                  />

                  {/* VALUE */}
                  <text
                    x={cx}
                    y={labelY + 2}
                    textAnchor="middle"
                    fill={color}
                    fontSize={10}
                    fontWeight={800}
                  >
                    {payload.value}
                  </text>
                </g>
              );
            }}
            activeDot={{
              r: 7,
              fill: "#ff913d",
              stroke: "#ffffff",
              strokeWidth: 3,
            }}
            isAnimationActive={true}
            animationDuration={1100}
            animationEasing="ease-out"
          />
        </LineChart>
      </ResponsiveContainer>
    ) : (
      <Empty />
    )}
  </div>
</div>

{/* PREMIUM LEGEND */}
<div className="flex flex-wrap items-center justify-between gap-3 pt-4">
  <div className="flex flex-wrap items-center gap-5">
    <span className="flex items-center gap-2">
      <span className="h-2.5 w-2.5 rounded-full bg-[#ff913d] shadow-[0_0_10px_rgba(255,145,61,0.45)]" />
      <span className="text-xs font-medium text-[#87958f]">
        Open
      </span>
      <b className="text-sm font-bold text-[#f47a20]">
        {monthlyOpen}
      </b>
    </span>

    <span className="flex items-center gap-2">
      <span className="h-2.5 w-2.5 rounded-full bg-[#36b879] shadow-[0_0_10px_rgba(54,184,121,0.45)]" />
      <span className="text-xs font-medium text-[#87958f]">
        Close
      </span>
      <b className="text-sm font-bold text-[#36b879]">
        {monthlyClosed}
      </b>
    </span>
  </div>

  <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#87958f]">
    Monthly Performance
  </span>
</div>



      </Panel>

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
                  <b className="truncate">
                    {item.name}
                  </b>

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
  color = "#65b96f",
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
          contentStyle={tooltipStyle}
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
          {totalAging ? (
            <ResponsiveContainer
              width="100%"
              height="100%"
            >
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
            <b>{totalAging}</b>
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
            color="#f47a20"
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
            color="#efb83f"
          />
        </div>
      </Panel>

    </section>
  );
}
