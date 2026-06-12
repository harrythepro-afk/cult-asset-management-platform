import React from "react";
import { Badge } from "@/components/ui/badge";
import { 
  getStatusColor, 
  getConditionColor, 
  getBookingStatusColor, 
  getIssueStatusColor, 
  getMaintenanceStatusColor 
} from "@/lib/utils";

type BadgeType = "assetStatus" | "assetCondition" | "booking" | "issue" | "maintenance";

interface StatusBadgeProps {
  status?: string | null;
  type: BadgeType;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, type, className }) => {
  const getBadgeStyle = () => {
    if (!status) return "bg-slate-500/10 text-slate-400 border-slate-500/20";
    switch (type) {
      case "assetStatus":
        return getStatusColor(status);
      case "assetCondition":
        return getConditionColor(status);
      case "booking":
        return getBookingStatusColor(status);
      case "issue":
        return getIssueStatusColor(status);
      case "maintenance":
        return getMaintenanceStatusColor(status);
      default:
        return "bg-slate-500/10 text-slate-400 border-slate-500/20";
    }
  };

  const getFormatLabel = () => {
    if (!status) return "Unknown";
    // Format status string (e.g. UNDER_MAINTENANCE -> Under Maintenance)
    return status
      .replace(/_/g, " ")
      .toLowerCase()
      .replace(/\b\w/g, (char) => char.toUpperCase());
  };

  return (
    <Badge 
      variant="outline" 
      className={`${getBadgeStyle()} font-medium px-2 py-0.5 border text-[11px] rounded-full shrink-0 ${className}`}
    >
      {getFormatLabel()}
    </Badge>
  );
};

export default StatusBadge;
