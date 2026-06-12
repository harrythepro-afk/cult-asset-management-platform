"use client";

import React, { useState, useEffect } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { DataTable, Column } from "@/components/shared/data-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog";
import { api } from "@/lib/api";
import { Location } from "@/types";
import { useAuth } from "@/contexts/auth-context";
import { Plus, MapPin, Trash2, Edit } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";

export default function LocationsPage() {
  const { hasPermission } = useAuth();
  const { toast } = useToast();

  const [locations, setLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [activeLocation, setActiveLocation] = useState<Location | null>(null);
  const [locationName, setLocationName] = useState("");
  const [locationSite, setLocationSite] = useState("");

  // Deletion state
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const canManage = hasPermission("locations", "create");

  useEffect(() => {
    fetchLocations();
  }, []);

  const fetchLocations = async () => {
    setLoading(true);
    try {
      const res = await api.get("/locations");
      setLocations(res.data.data);
    } catch (err: any) {
      console.error(err);
      toast({
        title: "Error loading locations",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!locationName.trim()) return;

    try {
      await api.post("/locations", {
        name: locationName.trim(),
        site: locationSite.trim() || undefined,
      });

      toast({ title: "Location created successfully", variant: "success" });
      setIsAddOpen(false);
      setLocationName("");
      setLocationSite("");
      fetchLocations();
    } catch (err: any) {
      toast({
        title: err.response?.data?.message || "Failed to create location",
        variant: "destructive",
      });
    }
  };

  const handleEditTrigger = (loc: Location) => {
    setActiveLocation(loc);
    setLocationName(loc.name);
    setLocationSite(loc.site || "");
    setIsEditOpen(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeLocation || !locationName.trim()) return;

    try {
      await api.put(`/locations/${activeLocation.id}`, {
        name: locationName.trim(),
        site: locationSite.trim() || undefined,
      });

      toast({ title: "Location updated successfully", variant: "success" });
      setIsEditOpen(false);
      setActiveLocation(null);
      setLocationName("");
      setLocationSite("");
      fetchLocations();
    } catch (err: any) {
      toast({
        title: err.response?.data?.message || "Failed to update location",
        variant: "destructive",
      });
    }
  };

  const handleDeleteTrigger = (id: string) => {
    setDeleteId(id);
    setIsDeleteOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteId) return;

    try {
      await api.delete(`/locations/${deleteId}`);
      toast({ title: "Location deleted successfully", variant: "success" });
      fetchLocations();
    } catch (err: any) {
      toast({
        title: err.response?.data?.message || "Failed to delete location. Check that no active items reference this space.",
        variant: "destructive",
      });
    }
  };

  const columns: Column<Location>[] = [
    {
      header: "Location / Room",
      accessorKey: "name",
      cell: (row) => (
        <div className="flex items-center space-x-2">
          <MapPin className="h-4 w-4 text-emerald-450" />
          <span className="font-semibold text-slate-200">{row.name}</span>
        </div>
      ),
    },
    {
      header: "Building / Site / Floor",
      accessorKey: "site",
      cell: (row) => <span className="text-xs text-slate-400">{row.site || "-"}</span>,
    },
    {
      header: "Created Date",
      accessorKey: "createdAt",
      cell: (row) => <span className="text-xs text-slate-500">{formatDate(row.createdAt)}</span>,
    },
    {
      header: "Actions",
      cell: (row) => {
        if (!canManage) return null;
        return (
          <div className="flex items-center space-x-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => handleEditTrigger(row)}
              className="h-8 w-8 text-blue-450 hover:bg-slate-900"
              title="Edit Location"
            >
              <Edit className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => handleDeleteTrigger(row.id)}
              className="h-8 w-8 text-rose-500 hover:bg-rose-955/20"
              title="Delete Location"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <PageHeader
        title="Physical Locations"
        description="Configure corporate buildings, IT closets, or storage rooms hosting equipment."
      >
        {canManage && (
          <Button onClick={() => setIsAddOpen(true)} size="sm" className="shadow-glass-glow">
            <Plus className="h-4 w-4 mr-1.5" /> Add Location
          </Button>
        )}
      </PageHeader>

      <DataTable
        data={locations}
        columns={columns}
        isLoading={loading}
        currentPage={1}
        totalPages={1}
        onPageChange={() => {}}
        sortKey="name"
        sortOrder="asc"
        onSortChange={() => {}}
        limit={50}
        onLimitChange={() => {}}
      />

      {/* Add Dialog */}
      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="bg-slate-950 border border-slate-800 text-slate-200 max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-white">Add Location</DialogTitle>
            <DialogDescription>Create a physical storage space reference.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddSubmit} className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <Label htmlFor="loc-name">Location / Room *</Label>
              <Input
                id="loc-name"
                placeholder="e.g. Server Room 3B, IT Lab..."
                value={locationName}
                onChange={(e) => setLocationName(e.target.value)}
                className="bg-slate-900 border-slate-800 text-slate-100"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="loc-site">Building / Site / Floor</Label>
              <Input
                id="loc-site"
                placeholder="e.g. Headquarters Floor 4, East Warehouse..."
                value={locationSite}
                onChange={(e) => setLocationSite(e.target.value)}
                className="bg-slate-900 border-slate-800 text-slate-100"
              />
            </div>
            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={() => setIsAddOpen(false)} className="border-slate-850 hover:bg-slate-900 hover:text-white">
                Cancel
              </Button>
              <Button type="submit" className="shadow-glass-glow">Create Location</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="bg-slate-950 border border-slate-800 text-slate-200 max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-white">Edit Location</DialogTitle>
            <DialogDescription>Modify location names or buildings.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleEditSubmit} className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <Label htmlFor="edit-name">Location / Room *</Label>
              <Input
                id="edit-name"
                value={locationName}
                onChange={(e) => setLocationName(e.target.value)}
                className="bg-slate-900 border-slate-800 text-slate-100"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-site">Building / Site / Floor</Label>
              <Input
                id="edit-site"
                value={locationSite}
                onChange={(e) => setLocationSite(e.target.value)}
                className="bg-slate-900 border-slate-800 text-slate-100"
              />
            </div>
            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={() => setIsEditOpen(false)} className="border-slate-855 hover:bg-slate-900 hover:text-white">
                Cancel
              </Button>
              <Button type="submit" className="shadow-glass-glow">Save Changes</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <ConfirmDialog
        isOpen={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        onConfirm={handleDeleteConfirm}
        title="Delete Location"
        description="Are you sure you want to delete this location? This operation cannot be undone."
        confirmLabel="Delete Location"
        isDestructive={true}
      />
    </div>
  );
}
