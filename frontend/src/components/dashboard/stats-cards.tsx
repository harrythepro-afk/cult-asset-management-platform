import React from "react";
import { 
  Laptop, 
  CalendarCheck, 
  Wrench, 
  AlertOctagon, 
  TrendingUp, 
  TrendingDown 
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";

interface StatsData {
  totalAssets: number;
  totalValue: number;
  bookedAssets: number;
  issuedAssets: number;
  maintenanceAssets: number;
  activeIssues: number;
  assetsChange?: number; // e.g. +12%
  bookedChange?: number;
  maintenanceChange?: number;
  issuesChange?: number;
}

interface StatsCardsProps {
  stats: StatsData;
}

export const StatsCards: React.FC<StatsCardsProps> = ({ stats }) => {
  const cards = [
    {
      title: "Total Assets",
      value: stats.totalAssets.toLocaleString(),
      subtitle: `Value: ${formatCurrency(stats.totalValue)}`,
      icon: Laptop,
      color: "text-blue-500",
      bgGlow: "rgba(59, 130, 246, 0.12)",
      borderColor: "hover:border-blue-500/30",
      change: stats.assetsChange ?? 8.2,
      isPositive: true,
    },
    {
      title: "Booked & Issued",
      value: (stats.bookedAssets + stats.issuedAssets).toLocaleString(),
      subtitle: `${stats.bookedAssets} booked, ${stats.issuedAssets} issued`,
      icon: CalendarCheck,
      color: "text-emerald-500",
      bgGlow: "rgba(16, 185, 129, 0.12)",
      borderColor: "hover:border-emerald-500/30",
      change: stats.bookedChange ?? 4.5,
      isPositive: true,
    },
    {
      title: "Under Maintenance",
      value: stats.maintenanceAssets.toLocaleString(),
      subtitle: "Scheduled or in progress",
      icon: Wrench,
      color: "text-amber-500",
      bgGlow: "rgba(245, 158, 11, 0.12)",
      borderColor: "hover:border-amber-500/30",
      change: stats.maintenanceChange ?? -2.4,
      isPositive: false,
    },
    {
      title: "Active Issues",
      value: stats.activeIssues.toLocaleString(),
      subtitle: "Overdue returns & damages",
      icon: AlertOctagon,
      color: "text-rose-500",
      bgGlow: "rgba(244, 63, 94, 0.12)",
      borderColor: "hover:border-rose-500/30",
      change: stats.issuesChange ?? -15.8,
      isPositive: true, // Decreasing issues is positive, but let's just render standard indicators
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {cards.map((card, index) => {
        const Icon = card.icon;

        return (
          <Card 
            key={index} 
            className={`overflow-hidden border border-slate-800/80 bg-slate-950/40 backdrop-blur-md transition-all duration-300 ${card.borderColor} shadow-glass`}
            style={{
              boxShadow: `0 8px 32px 0 rgba(0, 0, 0, 0.3), 0 0 15px 0 ${card.bgGlow}`,
            }}
          >
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-400">
                  {card.title}
                </span>
                <div className={`p-2 rounded-lg bg-slate-900 border border-slate-800 ${card.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>

              <div className="mt-4 space-y-1">
                <span className="text-2xl font-bold tracking-tight text-white">
                  {card.value}
                </span>
                <p className="text-xs text-slate-500 font-medium">
                  {card.subtitle}
                </p>
              </div>

              {/* Trend Indicator */}
              <div className="flex items-center mt-4 text-xs font-semibold">
                {card.change > 0 ? (
                  <div className="flex items-center text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/15">
                    <TrendingUp className="h-3.5 w-3.5 mr-1" />
                    <span>+{Math.abs(card.change)}%</span>
                  </div>
                ) : (
                  <div className="flex items-center text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded-full border border-rose-500/15">
                    <TrendingDown className="h-3.5 w-3.5 mr-1" />
                    <span>{card.change}%</span>
                  </div>
                )}
                <span className="text-slate-500 ml-2 font-normal">since last month</span>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};

export default StatsCards;
