"use client";

import React, { useState, useEffect } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { DataTable, Column } from "@/components/shared/data-table";
import { StatusBadge } from "@/components/shared/status-badge";
import { formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { api } from "@/lib/api";
import { AssetMaintenance, Asset } from "@/types";
import { useAuth } from "@/contexts/auth-context";
import { Wrench, Plus, Check, Play, Ban, Receipt } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";

export default function MaintenancePage() {
  const { hasPermission } = useAuth();
  const { toast } = useToast();

  const [records, setRecords] = useState<AssetMaintenance[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);

  // Pagination & Sorting
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [limit, setLimit] = useState(10);
  const [sortKey, setSortKey] = useState("scheduledDate");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  // Create Maintenance state
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [createData, setCreateData] = useState({
    assetId: "",
    title: "",
    description: "",
    scheduledDate: "",
    cost: "",
    vendor: "",
    notes: "",
  });

  // Complete Maintenance state
  const [activeRecord, setActiveRecord] = useState<AssetMaintenance | null>(null);
  const [isCompleteOpen, setIsCompleteOpen] = useState(false);
  const [completeData, setCompleteData] = useState({
    cost: "",
    notes: "",
    completedDate: new Date().toISOString().split("T")[0],
  });

  const canManage = hasPermission("maintenance", "create");

  useEffect(() => {
    fetchRecords();
    if (canManage) {
      fetchAssets();
    }
  }, [currentPage, limit, sortKey, sortOrder]);

  const fetchRecords = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams({
        page: currentPage.toString(),
        limit: limit.toString(),
        sortBy: sortKey,
        sortOrder: sortOrder,
      });

      const res = await api.get(`/maintenance?${queryParams.toString()}`);
      setRecords(res.data.data);

      const meta = res.data.meta;
      if (meta) {
        setTotalPages(meta.totalPages);
      } else {
        setTotalPages(Math.ceil(res.data.data.length / limit) || 1);
      }
    } catch (err: any) {
      console.error(err);
      toast({
        title: "Error loading maintenance logs",
        description: "Failed to connect to backend maintenance repository.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchAssets = async () => {
    try {
      const res = await api.get("/assets?limit=100");
      setAssets(res.data.data);
    } catch (err) {
      console.error("Failed to load asset lookup details", err);
    }
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createData.assetId || !createData.title || !createData.scheduledDate) {
      toast({ title: "Please fill in all required fields", variant: "destructive" });
      return;
    }

    try {
      await api.post("/maintenance", {
        ...createData,
        scheduledDate: new Date(createData.scheduledDate).toISOString(),
        cost: createData.cost ? Number(createData.cost) : undefined,
      });

      toast({ title: "Maintenance scheduled successfully", variant: "success" });
      setIsCreateOpen(false);
      // Reset form
      setCreateData({
        assetId: "",
        title: "",
        description: "",
        scheduledDate: "",
        cost: "",
        vendor: "",
        notes: "",
      });
      fetchRecords();
    } catch (err: any) {
      toast({
        title: err.response?.data?.message || "Failed to schedule maintenance",
        variant: "destructive",
      });
    }
  };

  const handleStartMaintenance = async (id: string) => {
    try {
      await api.put(`/maintenance/${id}`, { status: "IN_PROGRESS" });
      toast({ title: "Maintenance task set to IN PROGRESS", variant: "success" });
      fetchRecords();
    } catch (err: any) {
      toast({ title: "Failed to start maintenance", variant: "destructive" });
    }
  };

  const handleCancelMaintenance = async (id: string) => {
    if (!window.confirm("Are you sure you want to cancel this maintenance schedule?")) return;
    try {
      await api.put(`/maintenance/${id}`, { status: "CANCELLED" });
      toast({ title: "Maintenance schedule cancelled", variant: "success" });
      fetchRecords();
    } catch (err: any) {
      toast({ title: "Failed to cancel maintenance", variant: "destructive" });
    }
  };

  const handleCompleteTrigger = (record: AssetMaintenance) => {
    setActiveRecord(record);
    setCompleteData({
      cost: record.cost ? String(record.cost) : "",
      notes: record.notes || "",
      completedDate: new Date().toISOString().split("T")[0],
    });
    setIsCompleteOpen(true);
  };

  const handleCompleteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRecord) return;

    try {
      await api.put(`/maintenance/${activeRecord.id}`, {
        status: "COMPLETED",
        cost: Number(completeData.cost) || 0,
        notes: completeData.notes,
        completedDate: new Date(completeData.completedDate).toISOString(),
      });

      toast({ title: "Maintenance log registered as COMPLETED", variant: "success" });
      setIsCompleteOpen(false);
      setActiveRecord(null);
      fetchRecords();
    } catch (err: any) {
      toast({
        title: err.response?.data?.message || "Failed to complete maintenance record",
        variant: "destructive",
      });
    }
  };

  const columns: Column<AssetMaintenance>[] = [
    {
      header: "Asset",
      accessorKey: "asset.name",
      cell: (row) => (
        <div>
          <span className="font-semibold text-slate-200 block">{row.asset?.name}</span>
          <span className="text-[10px] text-slate-550 block font-medium">Tag: {row.asset?.assetTag}</span>
        </div>
      ),
    },
    {
      header: "Maintenance Task",
      accessorKey: "title",
      cell: (row) => (
        <div>
          <span className="font-medium text-slate-300 block">{row.title}</span>
          <span className="text-[10px] text-slate-500 line-clamp-1">{row.description}</span>
        </div>
      ),
    },
    {
      header: "Scheduled Date",
      accessorKey: "scheduledDate",
      sortable: true,
      cell: (row) => <span className="text-xs text-slate-400">{formatDate(row.scheduledDate)}</span>,
    },
    {
      header: "Completed Date",
      accessorKey: "completedDate",
      cell: (row) => <span className="text-xs text-slate-400">{row.completedDate ? formatDate(row.completedDate) : "-"}</span>,
    },
    {
      header: "Vendor",
      accessorKey: "vendor",
      cell: (row) => <span className="text-xs text-slate-350">{row.vendor || "-"}</span>,
    },
    {
      header: "Cost",
      accessorKey: "cost",
      cell: (row) => (
        <span className="text-xs font-semibold text-emerald-450">
          {row.cost ? `$${Number(row.cost).toLocaleString()}` : "-"}
        </span>
      ),
    },
    {
      header: "Status",
      accessorKey: "status",
      sortable: true,
      cell: (row) => <StatusBadge status={row.status} type="maintenance" />,
    },
    {
      header: "Actions",
      cell: (row) => {
        if (!canManage) return null;
        
        return (
          <div className="flex items-center space-x-1">
            {row.status === "SCHEDULED" && (
              <>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleStartMaintenance(row.id)}
                  className="h-8 w-8 text-blue-400 hover:bg-blue-950/20"
                  title="Start Maintenance Task"
                >
                  <Play className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleCancelMaintenance(row.id)}
                  className="h-8 w-8 text-rose-500 hover:bg-rose-950/20"
                  title="Cancel Maintenance Schedule"
                >
                  <Ban className="h-4 w-4" />
                </Button>
              </>
            )}

            {row.status === "IN_PROGRESS" && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => handleCompleteTrigger(row)}
                className="h-8 w-8 text-emerald-450 hover:bg-emerald-950/20"
                title="Complete Maintenance Task"
              >
                <Check className="h-4 w-4" />
              </Button>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Asset Maintenance Logs"
        description="Schedule preventative repairs, log warranty work, and track total asset expenditures."
      >
        {canManage && (
          <Button onClick={() => setIsCreateOpen(true)} size="sm" className="shadow-glass-glow">
            <Plus className="h-4 w-4 mr-1.5" /> Schedule Maintenance
          </Button>
        )}
      </PageHeader>

      <DataTable
        data={records}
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

      {/* Schedule Dialog Form */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="bg-slate-950 border border-slate-800 text-slate-200 max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-white">Schedule Maintenance Task</DialogTitle>
            <DialogDescription>
              Assign hardware checkups, repairs or software calibration schedules.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateSubmit} className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <Label htmlFor="m-assetId">Select Asset *</Label>
              <Select
                value={createData.assetId}
                onValueChange={(val) => setCreateData({ ...createData, assetId: val })}
              >
                <SelectTrigger id="m-assetId" className="bg-slate-900 border-slate-800 text-slate-250">
                  <SelectValue placeholder="Choose equipment..." />
                </SelectTrigger>
                <SelectContent className="bg-slate-950 border border-slate-800 text-slate-200 max-h-52">
                  {assets.map((a) => (
                    <SelectItem key={a.id} value={a.id}>
                      {a.name} ({a.assetTag})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="m-title">Task Title *</Label>
              <Input
                id="m-title"
                placeholder="e.g. Annual Screen Replacement, SSD Upgrade..."
                value={createData.title}
                onChange={(e) => setCreateData({ ...createData, title: e.target.value })}
                className="bg-slate-900 border-slate-800 text-slate-100"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="m-scheduledDate">Schedule Date *</Label>
                <Input
                  id="m-scheduledDate"
                  type="date"
                  value={createData.scheduledDate}
                  onChange={(e) => setCreateData({ ...createData, scheduledDate: e.target.value })}
                  className="bg-slate-900 border-slate-800 text-slate-100"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="m-cost">Est. Cost ($)</Label>
                <Input
                  id="m-cost"
                  type="number"
                  placeholder="0.00"
                  value={createData.cost}
                  onChange={(e) => setCreateData({ ...createData, cost: e.target.value })}
                  className="bg-slate-900 border-slate-800 text-slate-100"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="m-vendor">Service Vendor Name</Label>
              <Input
                id="m-vendor"
                placeholder="e.g. Apple Store support, Dell technician..."
                value={createData.vendor}
                onChange={(e) => setCreateData({ ...createData, vendor: e.target.value })}
                className="bg-slate-900 border-slate-800 text-slate-100"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="m-description">Description / Notes</Label>
              <Textarea
                id="m-description"
                placeholder="Add specifications, symptoms, or repair details..."
                value={createData.description}
                onChange={(e) => setCreateData({ ...createData, description: e.target.value })}
                rows={3}
                className="bg-slate-900 border-slate-800 text-slate-100"
              />
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsCreateOpen(false)}
                className="border-slate-850 hover:bg-slate-900 hover:text-white"
              >
                Cancel
              </Button>
              <Button type="submit" className="shadow-glass-glow">Schedule Task</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Complete Maintenance Dialog */}
      <Dialog open={isCompleteOpen} onOpenChange={setIsCompleteOpen}>
        <DialogContent className="bg-slate-950 border border-slate-800 text-slate-200 max-w-md">
          <DialogHeader>
            <DialogTitle className="text-white">Complete Maintenance Log</DialogTitle>
            <DialogDescription>
              Record the final service receipt costs and technician notes.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCompleteSubmit} className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <Label htmlFor="c-completedDate">Completed Date *</Label>
              <Input
                id="c-completedDate"
                type="date"
                value={completeData.completedDate}
                onChange={(e) => setCompleteData({ ...completeData, completedDate: e.target.value })}
                className="bg-slate-900 border-slate-800 text-slate-100"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="c-cost">Actual Cost ($) *</Label>
              <Input
                id="c-cost"
                type="number"
                required
                placeholder="e.g. 150.00"
                value={completeData.cost}
                onChange={(e) => setCompleteData({ ...completeData, cost: e.target.value })}
                className="bg-slate-900 border-slate-800 text-slate-100"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="c-notes">Completion / Maintenance Notes</Label>
              <Textarea
                id="c-notes"
                placeholder="e.g. SSD replaced successfully. Tested and boot speed is fast. No errors."
                value={completeData.notes}
                onChange={(e) => setCompleteData({ ...completeData, notes: e.target.value })}
                rows={3}
                className="bg-slate-900 border-slate-800 text-slate-100"
              />
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsCompleteOpen(false)}
                className="border-slate-850 hover:bg-slate-900 hover:text-white"
              >
                Cancel
              </Button>
              <Button type="submit" className="bg-emerald-600 hover:bg-emerald-550 text-white shadow shadow-emerald-950/40">
                Log Completed
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
