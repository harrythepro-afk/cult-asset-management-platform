import React from "react";
import { 
  Plus, 
  RefreshCw, 
  Trash2, 
  LogIn, 
  LogOut, 
  CheckCircle, 
  XCircle, 
  Wrench, 
  CalendarDays,
  FileText
} from "lucide-react";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  CardDescription 
} from "@/components/ui/card";
import { AuditLog } from "@/types";
import { formatDateTime } from "@/lib/utils";

interface RecentActivityProps {
  logs: AuditLog[];
  isLoading?: boolean;
}

export const RecentActivity: React.FC<RecentActivityProps> = ({ logs, isLoading = false }) => {
  const getActionIcon = (action: string) => {
    switch (action) {
      case "CREATE":
        return { icon: Plus, color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20" };
      case "UPDATE":
        return { icon: RefreshCw, color: "text-blue-400 bg-blue-500/10 border-blue-500/20" };
      case "DELETE":
        return { icon: Trash2, color: "text-rose-400 bg-rose-500/10 border-rose-500/20" };
      case "LOGIN":
        return { icon: LogIn, color: "text-indigo-400 bg-indigo-500/10 border-indigo-500/20" };
      case "LOGOUT":
        return { icon: LogOut, color: "text-slate-400 bg-slate-500/10 border-slate-500/20" };
      case "APPROVE":
      case "ISSUE":
        return { icon: CheckCircle, color: "text-teal-400 bg-teal-500/10 border-teal-500/20" };
      case "REJECT":
      case "CANCEL":
        return { icon: XCircle, color: "text-amber-400 bg-amber-500/10 border-amber-500/20" };
      case "MAINTENANCE":
        return { icon: Wrench, color: "text-yellow-400 bg-yellow-500/10 border-yellow-500/20" };
      case "BOOK":
        return { icon: CalendarDays, color: "text-purple-400 bg-purple-500/10 border-purple-500/20" };
      default:
        return { icon: FileText, color: "text-slate-400 bg-slate-500/10 border-slate-500/20" };
    }
  };

  const getLogMessage = (log: AuditLog) => {
    const userName = log.user 
      ? `${log.user.firstName} ${log.user.lastName}`
      : "System";

    const assetName = log.asset ? log.asset.name : `Asset Tag #${log.entityId}`;

    switch (log.action) {
      case "CREATE":
        return `${userName} created a new ${log.entity.toLowerCase()}: ${assetName}`;
      case "UPDATE":
        return `${userName} updated details for ${log.entity.toLowerCase()}: ${assetName}`;
      case "DELETE":
        return `${userName} deleted a ${log.entity.toLowerCase()}`;
      case "LOGIN":
        return `${userName} logged into the platform`;
      case "LOGOUT":
        return `${userName} logged out of the platform`;
      case "APPROVE":
        return `${userName} approved booking request for ${assetName}`;
      case "REJECT":
        return `${userName} rejected booking request for ${assetName}`;
      case "BOOK":
        return `${userName} requested booking for ${assetName}`;
      case "ISSUE":
        return `${userName} checked out/issued ${assetName}`;
      case "RETURN":
        return `${userName} checked in/returned ${assetName}`;
      case "MAINTENANCE":
        return `${userName} scheduled maintenance for ${assetName}`;
      default:
        return `${userName} performed action ${log.action.toLowerCase()} on ${log.entity.toLowerCase()}`;
    }
  };

  return (
    <Card className="border border-slate-800 bg-slate-950/40 backdrop-blur-md shadow-glass col-span-1 lg:col-span-2">
      <CardHeader>
        <CardTitle className="text-white font-semibold">Recent Activity</CardTitle>
        <CardDescription>Live log of operations across the platform</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-4 py-4">
            <div className="flex items-center space-x-3">
              <div className="h-8 w-8 animate-pulse rounded-full bg-slate-800" />
              <div className="space-y-2 flex-1">
                <div className="h-3 w-1/3 animate-pulse rounded bg-slate-800" />
                <div className="h-2.5 w-1/4 animate-pulse rounded bg-slate-800" />
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="h-8 w-8 animate-pulse rounded-full bg-slate-800" />
              <div className="space-y-2 flex-1">
                <div className="h-3 w-1/2 animate-pulse rounded bg-slate-800" />
                <div className="h-2.5 w-1/3 animate-pulse rounded bg-slate-800" />
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="h-8 w-8 animate-pulse rounded-full bg-slate-800" />
              <div className="space-y-2 flex-1">
                <div className="h-3 w-1/4 animate-pulse rounded bg-slate-800" />
                <div className="h-2.5 w-1/5 animate-pulse rounded bg-slate-800" />
              </div>
            </div>
          </div>
        ) : logs.length === 0 ? (
          <div className="py-8 text-center text-sm text-slate-500">
            No recent operations recorded
          </div>
        ) : (
          <div className="relative border-l border-slate-850 ml-4 pl-6 space-y-6 max-h-[350px] overflow-y-auto no-scrollbar py-2">
            {logs.map((log) => {
              const { icon: Icon, color } = getActionIcon(log.action);

              return (
                <div key={log.id} className="relative group">
                  {/* Timeline Node Icon */}
                  <span className={`absolute -left-[35px] top-0 flex h-7 w-7 items-center justify-center rounded-full border ${color} shadow-sm backdrop-blur-md transition-all duration-300 group-hover:scale-110`}>
                    <Icon className="h-3.5 w-3.5" />
                  </span>

                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-slate-200">
                      {getLogMessage(log)}
                    </p>
                    <p className="text-[10px] text-slate-500 font-medium">
                      {formatDateTime(log.createdAt)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default RecentActivity;
