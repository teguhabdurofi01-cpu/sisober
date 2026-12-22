
"use client";

import { useMemo } from "react";
import type { ReactNode, ReactElement } from "react";

import {
  Area,
  AreaChart,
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

// Recharts SVG dot return type
type SvgDotRenderer = (props: any) => ReactElement<SVGElement>;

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
  // ----------------------------------------------------------

  const chartData = useMemo(() => {
    const maxVal = Math.max(
      ...monthly.map((item) =>
        Math.max(item.closed, item.open)
      ),
      1
    );

    const tightGap = Math.max(
      3,
      Math.round(maxVal * 0.03)
    );

    return monthly.map((item) => {
      const isZeroOpen = item.open === 0;

      const visualOpenPos = isZeroOpen
        ? null
        : Math.max(
            1,
            item.closed - (tightGap + item.open * 0.2)
          );

      return {
        ...item,
        isZeroOpen,
        visualOpenPos,
      };
    });
  }, [monthly]);

  // ----------------------------------------------------------
  // CUSTOM CLOSED DOT
  // ----------------------------------------------------------

  const renderClosedDot: SvgDotRenderer = (props) => {
    const { cx, cy, payload } = props;

    if (cx == null || cy == null) {
      return <g />;
    }

    // Special marker when Open = 0
    if (payload?.isZeroOpen) {
      return (
        <g>
          <circle
            cx={cx}
            cy={cy}
            r={5}
            fill="#ffffff"
            stroke="#f47a20"
            strokeWidth={1.6}
            strokeDasharray="2 1.5"
          />

          <circle
            cx={cx}
            cy={cy}
            r={2.8}
            fill="#36835a"
          />
        </g>
      );
    }

    // Normal closed marker
    return (
      <circle
        cx={cx}
        cy={cy}
        r={3.5}
        fill="#ffffff"
        stroke="#36835a"
        strokeWidth={2}
      />
    );
  };

  // ----------------------------------------------------------
  // CUSTOM OPEN DOT + ORIGINAL VALUE LABEL
  // ----------------------------------------------------------

  const renderOpenDotWithLabel: SvgDotRenderer = (props) => {
    const { cx, cy, payload } = props;

    if (
      cx == null ||
      cy == null ||
      payload?.isZeroOpen
    ) {
      return <g />;
    }

    return (
      <g>
        <circle
          cx={cx}
          cy={cy}
          r={3.5}
          fill="#ffffff"
          stroke="#f47a20"
          strokeWidth={2}
        />

        <rect
          x={cx - 10}
          y={cy + 6}
          width={20}
          height={14}
          rx={4}
          fill="#ffffff"
          fillOpacity={0.9}
        />

        <text
          x={cx}
          y={cy + 16}
          textAnchor="middle"
          fill="#d95d0b"
          fontSize={10}
          fontWeight={700}
        >
          {payload.open}
        </text>
      </g>
    );
  };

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
        <div className="h-[310px] lg:h-[340px]">
          {chartData.length ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={chartData}
                margin={{
                  left: -18,
                  right: 14,
                  top: 16,
                  bottom: 8,
                }}
              >
                <defs>
                  <linearGradient
                    id="gradOpen"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="5%"
                      stopColor="#f47a20"
                      stopOpacity={0.2}
                    />
                    <stop
                      offset="95%"
                      stopColor="#f47a20"
                      stopOpacity={0}
                    />
                  </linearGradient>

                  <linearGradient
                    id="gradClosed"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="5%"
                      stopColor="#36835a"
                      stopOpacity={0.2}
                    />
                    <stop
                      offset="95%"
                      stopColor="#36835a"
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  stroke="#e6ece9"
                  strokeDasharray="4 4"
                  vertical={false}
                />

                <XAxis
                  dataKey="name"
                  tick={{
                    fill: "#6f7e79",
                    fontSize: 11,
                    fontWeight: 500,
                  }}
                  axisLine={false}
                  tickLine={false}
                  dy={8}
                />

                <YAxis
                  tick={{
                    fill: "#6f7e79",
                    fontSize: 11,
                  }}
                  axisLine={false}
                  tickLine={false}
                  allowDecimals={false}
                />

                <Tooltip
                  cursor={{
                    stroke: "#cbd5e1",
                    strokeWidth: 1,
                    strokeDasharray: "4 4",
                  }}
                  contentStyle={{
                    ...tooltipStyle,
                    borderRadius: 10,
                    border: "1px solid #e2e8f0",
                    boxShadow:
                      "0 10px 25px -5px rgba(0, 0, 0, 0.08)",
                    padding: "10px 14px",
                  }}
                  formatter={(
                    value: any,
                    name: string,
                    item: any
                  ) => {
                    if (name === "Open") {
                      return [
                        item.payload.open,
                        "Status Open",
                      ];
                    }

                    return [
                      item.payload.closed,
                      "Close",
                    ];
                  }}
                  itemStyle={{
                    color: "#17231f",
                    fontWeight: 600,
                    fontSize: 12,
                  }}
                  labelStyle={{
                    color: "#6f7e79",
                    marginBottom: 4,
                    fontSize: 11,
                  }}
                />

                {/* GREEN AREA - CLOSED */}

                <Area
                  type="monotone"
                  dataKey="closed"
                  name="Close"
                  stroke="#36835a"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#gradClosed)"
                  dot={renderClosedDot}
                  activeDot={{
                    r: 6,
                    fill: "#36835a",
                    stroke: "#ffffff",
                    strokeWidth: 2,
                  }}
                />

                {/* ORANGE AREA - OPEN */}

                <Area
                  type="monotone"
                  dataKey="visualOpenPos"
                  name="Open"
                  stroke="#f47a20"
                  strokeWidth={2.5}
                  connectNulls={false}
                  fillOpacity={1}
                  fill="url(#gradOpen)"
                  dot={renderOpenDotWithLabel}
                  activeDot={{
                    r: 6,
                    fill: "#f47a20",
                    stroke: "#ffffff",
                    strokeWidth: 2,
                  }}
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <Empty />
          )}
        </div>

        {/* CHART LEGEND */}

        <div className="chart-key">
          <span>
            <i className="bg-[#f47a20]" />
            Status Open <b>{monthlyOpen}</b>
          </span>

          <span>
            <i className="bg-[#36835a]" />
            Close <b>{monthlyClosed}</b>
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
