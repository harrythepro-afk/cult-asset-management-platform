"use client";

import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart";

interface CategoryCount {
  name: string;
  count: number;
}

interface CategoryChartProps {
  data: CategoryCount[];
}

export const CategoryChart: React.FC<CategoryChartProps> = ({ data }) => {
  const chartConfig = {
    count: {
      label: "Assets",
      color: "#8b5cf6", // purple-500
    },
  };

  const COLORS = ["#3b82f6", "#10b981", "#8b5cf6", "#f59e0b", "#f43f5e", "#06b6d4"];

  return (
    <Card className="border border-slate-800 bg-slate-950/40 backdrop-blur-md shadow-glass col-span-1">
      <CardHeader className="pb-2">
        <CardTitle className="text-white font-semibold">Category Breakdown</CardTitle>
        <CardDescription>Number of assets allocated per category</CardDescription>
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (
          <div className="h-64 flex items-center justify-center text-sm text-slate-500">
            No category data available
          </div>
        ) : (
          <div className="h-64">
            <ChartContainer config={chartConfig} className="w-full h-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={data}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="name"
                    tickLine={false}
                    axisLine={false}
                    dy={8}
                    style={{ fill: "#64748b", fontSize: 10 }}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    dx={-8}
                    style={{ fill: "#64748b", fontSize: 10 }}
                  />
                  <Tooltip content={<ChartTooltipContent hideLabel />} />
                  <Bar
                    dataKey="count"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={40}
                  >
                    {data.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={COLORS[index % COLORS.length]} 
                        opacity={0.85}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default CategoryChart;
