"use client";

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { AnalystRecs } from "@/types";

const COLORS = {
  strongBuy: "#00d4aa",
  buy: "#22c55e",
  hold: "#f59e0b",
  sell: "#ef4444",
  strongSell: "#dc2626",
};

const LABELS = {
  strongBuy: "Strong Buy",
  buy: "Buy",
  hold: "Hold",
  sell: "Sell",
  strongSell: "Strong Sell",
};

interface AnalystDonutProps {
  data: AnalystRecs;
}

const CustomLegend = ({ payload }: any) => (
  <div className="flex flex-wrap gap-x-3 gap-y-1 justify-center mt-1">
    {payload?.map((entry: any) => (
      <div key={entry.name} className="flex items-center gap-1">
        <div className="w-2 h-2 rounded-full" style={{ background: entry.color }} />
        <span className="text-[10px] text-text-secondary">{entry.name}</span>
        <span className="text-[10px] font-mono text-text-muted">({entry.payload.value})</span>
      </div>
    ))}
  </div>
);

const CustomTooltip = ({ active, payload }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="px-3 py-2 rounded-lg text-xs" style={{ background: "#0d1421", border: "1px solid #1e2d45" }}>
      <p className="font-medium" style={{ color: payload[0].payload.fill }}>{payload[0].name}</p>
      <p className="text-text-secondary">{payload[0].value} analysts</p>
    </div>
  );
};

export default function AnalystDonut({ data }: AnalystDonutProps) {
  const chartData = (Object.keys(COLORS) as (keyof AnalystRecs)[])
    .map((key) => ({
      name: LABELS[key as keyof typeof LABELS],
      value: data[key] || 0,
      fill: COLORS[key as keyof typeof COLORS],
    }))
    .filter((d) => d.value > 0);

  const total = chartData.reduce((sum, d) => sum + d.value, 0);

  if (total === 0) {
    return (
      <div className="flex items-center justify-center h-20">
        <p className="text-xs text-text-muted">No analyst data available</p>
      </div>
    );
  }

  const buyPct = Math.round(
    (((data.strongBuy || 0) + (data.buy || 0)) / total) * 100
  );

  return (
    <div className="flex items-center gap-4">
      <div style={{ width: 120, height: 120 }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={35}
              outerRadius={52}
              paddingAngle={2}
              dataKey="value"
              stroke="none"
            >
              {chartData.map((entry, index) => (
                <Cell key={index} fill={entry.fill} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="flex-1">
        <div className="mb-2">
          <span className="text-xl font-bold text-accent-green" style={{ fontFamily: "Syne, sans-serif" }}>
            {buyPct}%
          </span>
          <span className="text-xs text-text-muted ml-1">Buy/Strong Buy</span>
        </div>
        <div className="space-y-1">
          {chartData.map((d) => (
            <div key={d.name} className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: d.fill }} />
              <span className="text-[10px] text-text-secondary flex-1">{d.name}</span>
              <span className="text-[10px] font-mono text-text-muted">{d.value}</span>
              <div className="w-12 h-1 rounded-full overflow-hidden bg-bg-border">
                <div className="h-full rounded-full" style={{
                  background: d.fill,
                  width: `${(d.value / total) * 100}%`
                }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
