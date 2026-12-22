"use client";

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

export type Point = {
  name: string;
  value: number;
  total?: number;
  closed?: number;
};
export type MonthlyPoint = { name: string; created: number; closed: number };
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

const tooltipStyle = {
  background: "#ffffff",
  border: "1px solid #d8dfdc",
  borderRadius: 7,
  color: "#17231f",
  boxShadow: "0 18px 40px rgba(25,55,42,.14)",
};
const palette = ["#f47a20", "#65b96f", "#efb83f", "#7f78a8", "#d95649"];

function Panel({
  title,
