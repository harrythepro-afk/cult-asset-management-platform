"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

// Simple chart config interface
export type ChartConfig = {
  [key: string]: {
    label: React.ReactNode;
    color?: string;
    theme?: Record<string, string>;
  };
};

const ChartContext = React.createContext<{
  config: ChartConfig;
} | null>(null);

function useChart() {
  const context = React.useContext(ChartContext);
  if (!context) {
    throw new Error("useChart must be used within a ChartContainer");
  }
  return context;
}

export const ChartContainer = React.forwardRef<
  HTMLDivElement,
  React.ComponentProps<"div"> & {
    config: ChartConfig;
    children: React.ReactNode;
  }
>(({ id, className, config, children, ...props }, ref) => {
  const uniqueId = React.useId();
  const chartId = id || `chart-${uniqueId}`;

  return (
    <ChartContext.Provider value={{ config }}>
      <div
        ref={ref}
        id={chartId}
        className={cn(
          "flex aspect-video justify-center text-xs [&_.recharts-cartesian-grid-horizontal_line]:stroke-slate-800 [&_.recharts-cartesian-grid-vertical_line]:stroke-slate-800 [&_.recharts-axis-line]:stroke-slate-800 [&_.recharts-dot_circle]:fill-slate-950 [&_.recharts-label]:fill-slate-400 [&_.recharts-sector]:stroke-slate-950 [&_.recharts-active-dot_circle]:stroke-slate-950 [&_.recharts-legend-item-text]:!text-slate-300",
          className
        )}
        {...props}
      >
        {/* Style injector for CSS variables based on colors in ChartConfig */}
        <ChartStyle id={chartId} config={config} />
        {children}
      </div>
    </ChartContext.Provider>
  );
});
ChartContainer.displayName = "ChartContainer";

function ChartStyle({ id, config }: { id: string; config: ChartConfig }) {
  const colorStyles = Object.entries(config)
    .map(([key, value]) => {
      if (!value.color) return null;
      return `#${id} { --color-${key}: ${value.color}; }`;
    })
    .filter(Boolean)
    .join("\n");

  if (!colorStyles) return null;

  return <style dangerouslySetInnerHTML={{ __html: colorStyles }} />;
}

export const ChartTooltipContent = React.forwardRef<
  HTMLDivElement,
  {
    active?: boolean;
    payload?: any[];
    label?: string;
    hideLabel?: boolean;
    indicator?: "dot" | "line";
  }
>(({ active, payload, label, hideLabel = false, indicator = "dot" }, ref) => {
  const { config } = useChart();

  if (!active || !payload || !payload.length) {
    return null;
  }

  return (
    <div
      ref={ref}
      className="grid min-w-[8rem] items-start gap-1.5 rounded-lg border border-slate-800 bg-slate-950/90 px-2.5 py-1.5 text-xs shadow-xl backdrop-blur-md"
    >
      {!hideLabel && (
        <div className="font-medium text-slate-400">{label}</div>
      )}
      <div className="grid gap-1.5">
        {payload.map((item, index) => {
          const key = item.name || item.dataKey;
          const configItem = config[key];
          const color = item.color || configItem?.color;

          return (
            <div
              key={index}
              className="flex items-center gap-2"
            >
              {indicator === "dot" && (
                <div
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: color }}
                />
              )}
              {indicator === "line" && (
                <div
                  className="h-0.5 w-3 rounded-full"
                  style={{ backgroundColor: color }}
                />
              )}
              <div className="flex flex-1 justify-between gap-4">
                <span className="text-slate-300">{configItem?.label || key}</span>
                <span className="font-semibold text-slate-100">{item.value}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
});
ChartTooltipContent.displayName = "ChartTooltipContent";
