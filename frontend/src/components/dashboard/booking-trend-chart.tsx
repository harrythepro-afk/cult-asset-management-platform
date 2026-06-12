"use client";

import React from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart";

interface TrendData {
  date: string;
  count: number;
}

interface BookingTrendChartProps {
  data: TrendData[];
}

export const BookingTrendChart: React.FC<BookingTrendChartProps> = ({ data }) => {
  const chartConfig = {
    count: {
      label: "Bookings",
      color: "#3b82f6", // blue-500
    },
  };

  return (
    <Card className="border border-slate-800 bg-slate-950/40 backdrop-blur-md shadow-glass col-span-1 lg:col-span-2">
      <CardHeader className="pb-2">
        <CardTitle className="text-white font-semibold">Booking Request Trends</CardTitle>
        <CardDescription>Daily booking requests over the past 30 days</CardDescription>
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (
          <div className="h-64 flex items-center justify-center text-sm text-slate-500">
            No booking trend data available
          </div>
        ) : (
          <div className="h-64">
            <ChartContainer config={chartConfig} className="w-full h-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={data}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis 
                    dataKey="date" 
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
                  <Tooltip content={<ChartTooltipContent />} />
                  <Legend 
                    verticalAlign="top" 
                    height={36} 
                    iconType="circle"
                    iconSize={8}
                    formatter={() => (
                      <span className="text-[11px] font-medium text-slate-350">Active Bookings</span>
                    )}
                  />
                  <Line
                    type="monotone"
                    dataKey="count"
                    stroke="var(--color-count)"
                    strokeWidth={2}
                    activeDot={{ r: 5, strokeWidth: 0 }}
                    dot={{ r: 2, strokeWidth: 0, fill: "var(--color-count)" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </ChartContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default BookingTrendChart;
