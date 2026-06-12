"use client";

import React from "react";
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  Tooltip, 
  Legend 
} from "recharts";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  CardDescription 
} from "@/components/ui/card";
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart";

interface StatusCount {
  status: string;
  count: number;
}

interface AssetStatusChartProps {
  data: StatusCount[];
}

export const AssetStatusChart: React.FC<AssetStatusChartProps> = ({ data }) => {
  // Map raw status names to user-friendly titles
  const formattedData = data.map((item) => ({
    name: item.status
      .replace(/_/g, " ")
      .toLowerCase()
      .replace(/\b\w/g, (char) => char.toUpperCase()),
    value: item.count,
    rawStatus: item.status,
  }));

  const COLORS = {
    AVAILABLE: "#10b981",       // emerald-500
    BOOKED: "#3b82f6",          // blue-500
    ISSUED: "#8b5cf6",          // purple-500
    UNDER_MAINTENANCE: "#f59e0b", // amber-500
    RETIRED: "#64748b",         // slate-500
    LOST: "#f43f5e",            // rose-500
  };

  const chartConfig = {
    value: {
      label: "Count",
    },
  };

  return (
    <Card className="border border-slate-800 bg-slate-950/40 backdrop-blur-md shadow-glass col-span-1">
      <CardHeader className="pb-2">
        <CardTitle className="text-white font-semibold">Status Distribution</CardTitle>
        <CardDescription>Visual breakdown of current asset statuses</CardDescription>
      </CardHeader>
      <CardContent>
        {formattedData.length === 0 ? (
          <div className="h-64 flex items-center justify-center text-sm text-slate-500">
            No status data available
          </div>
        ) : (
          <div className="h-64">
            <ChartContainer config={chartConfig} className="w-full h-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip content={<ChartTooltipContent hideLabel />} />
                  <Pie
                    data={formattedData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {formattedData.map((entry, index) => {
                      const statusColor = COLORS[entry.rawStatus as keyof typeof COLORS] || "#94a3b8";
                      return (
                        <Cell 
                          key={`cell-${index}`} 
                          fill={statusColor} 
                          stroke="#020617" 
                          strokeWidth={2}
                        />
                      );
                    })}
                  </Pie>
                  <Legend 
                    verticalAlign="bottom" 
                    height={36} 
                    iconType="circle"
                    iconSize={8}
                    formatter={(value) => (
                      <span className="text-[11px] font-medium text-slate-350">{value}</span>
                    )}
                  />
                </PieChart>
              </ResponsiveContainer>
            </ChartContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default AssetStatusChart;
