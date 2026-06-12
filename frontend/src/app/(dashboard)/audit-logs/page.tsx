"use client";

import React, { useState, useEffect } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { DataTable, Column } from "@/components/shared/data-table";
import { formatDate } from "@/lib/utils";
import { api } from "@/lib/api";
import { AuditLog } from "@/types";
import { useAuth } from "@/contexts/auth-context";
import { ShieldCheck, Eye, Terminal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription 
} from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";

export default function AuditLogsPage() {
  const { hasPermission } = useAuth();
  const { toast } = useToast();

  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);

  // Pagination & Sorting State
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [limit, setLimit] = useState(10);
  const [sortKey, setSortKey] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [searchValue, setSearchValue] = useState("");

  // Inspect state
  const [activeLog, setActiveLog] = useState<AuditLog | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    fetchLogs();
  }, [currentPage, limit, sortKey, sortOrder, searchValue]);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams({
        page: currentPage.toString(),
        limit: limit.toString(),
        sortBy: sortKey,
        sortOrder: sortOrder,
      });

      if (searchValue) {
        queryParams.append("search", searchValue);
      }

      const res = await api.get(`/audit-logs?${queryParams.toString()}`);
      setLogs(res.data.data);

      const meta = res.data.meta;
      if (meta) {
        setTotalPages(meta.totalPages);
      } else {
        setTotalPages(Math.ceil(res.data.data.length / limit) || 1);
      }
    } catch (err: any) {
      console.error(err);
      toast({
        title: "Error loading security logs",
        description: "Failed to connect to backend audit logs.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleInspect = (log: AuditLog) => {
    setActiveLog(log);
    setIsOpen(true);
  };

  const columns: Column<AuditLog>[] = [
    {
      header: "Operator",
      accessorKey: "user.email",
      cell: (row) => (
        <div>
          <span className="font-semibold text-slate-200 block">
            {row.user?.firstName} {row.user?.lastName}
          </span>
          <span className="text-[10px] text-slate-550 block font-medium">{row.user?.email}</span>
        </div>
      ),
    },
    {
      header: "Action",
      accessorKey: "action",
      cell: (row) => {
        const actionColors: Record<string, string> = {
          CREATE: "bg-emerald-950/40 border-emerald-900 text-emerald-450",
          UPDATE: "bg-blue-950/40 border-blue-900 text-blue-400",
          DELETE: "bg-rose-950/40 border-rose-900 text-rose-500",
          CHECKOUT: "bg-indigo-950/40 border-indigo-900 text-indigo-400",
          RETURN: "bg-amber-950/40 border-amber-900 text-amber-500",
        };
        const colorClass = actionColors[row.action] || "bg-slate-900 border-slate-800 text-slate-300";
        return (
          <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold border ${colorClass}`}>
            {row.action}
          </span>
        );
      },
    },
    {
      header: "Target Resource",
      accessorKey: "entity",
      cell: (row) => (
        <div>
          <span className="font-medium text-slate-300 block">{row.entity}</span>
          <span className="text-[10px] text-slate-500 font-mono">ID: {row.entityId.slice(0, 18)}...</span>
        </div>
      ),
    },
    {
      header: "Timestamp",
      accessorKey: "createdAt",
      sortable: true,
      cell: (row) => <span className="text-xs text-slate-400">{formatDate(row.createdAt, "MMM dd, yyyy h:mm:ss a")}</span>,
    },
    {
      header: "Details",
      cell: (row) => (
        <Button
          variant="ghost"
          size="icon"
          onClick={() => handleInspect(row)}
          className="h-8 w-8 text-slate-400 hover:bg-slate-900 hover:text-white"
          title="Inspect Audit payload"
        >
          <Eye className="h-4 w-4" />
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Security & Audit Logs"
        description="Immutable system ledger tracking user logins, bookings, checkouts, and asset configurations."
      />

      <DataTable
        data={logs}
        columns={columns}
        isLoading={loading}
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
        sortKey={sortKey}
        sortOrder={sortOrder}
        onSortChange={(key, order) => {
          setSortKey(key);
          setSortOrder(order);
        }}
        limit={limit}
        onLimitChange={setLimit}
      />

      {/* JSON Inspector Dialog */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="bg-slate-950 border border-slate-850 text-slate-200 max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader className="pb-3 border-b border-slate-900">
            <DialogTitle className="text-white flex items-center">
              <ShieldCheck className="h-5 w-5 mr-2 text-blue-400" />
              Audit Event Inspector
            </DialogTitle>
            <DialogDescription className="text-slate-450 text-xs">
              Review parameters altered during this database transaction event.
            </DialogDescription>
          </DialogHeader>

          {activeLog && (
            <div className="space-y-5 pt-3 text-xs leading-normal">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-slate-500 block">Operator email</span>
                  <span className="text-slate-300 font-semibold">{activeLog.user?.email}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Timestamp</span>
                  <span className="text-slate-350 font-semibold">{formatDate(activeLog.createdAt, "PPP p")}</span>
                </div>
              </div>

              {/* Old Values JSON */}
              {activeLog.oldValues && (
                <div className="space-y-1.5">
                  <span className="text-slate-500 font-semibold uppercase block flex items-center">
                    <Terminal className="h-3.5 w-3.5 mr-1" /> Old Record Data
                  </span>
                  <div className="bg-slate-900/40 p-3 rounded-lg border border-slate-900 font-mono text-[10px] overflow-x-auto text-slate-300 max-h-48">
                    <pre>{JSON.stringify(activeLog.oldValues, null, 2)}</pre>
                  </div>
                </div>
              )}

              {/* New Values JSON */}
              {activeLog.newValues && (
                <div className="space-y-1.5">
                  <span className="text-slate-500 font-semibold uppercase block flex items-center font-semibold">
                    <Terminal className="h-3.5 w-3.5 mr-1 text-emerald-400" /> New Record Data
                  </span>
                  <div className="bg-slate-900/40 p-3 rounded-lg border border-slate-900 font-mono text-[10px] overflow-x-auto text-emerald-350 max-h-48">
                    <pre>{JSON.stringify(activeLog.newValues, null, 2)}</pre>
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
