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
import { Department } from "@/types";
import { useAuth } from "@/contexts/auth-context";
import { Plus, Building, Trash2, Edit, FileCode } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";

export default function DepartmentsPage() {
  const { hasPermission } = useAuth();
  const { toast } = useToast();

  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [activeDept, setActiveDept] = useState<Department | null>(null);
  
  const [formData, setFormData] = useState({
    name: "",
    code: "",
  });

  // Deletion state
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const canManage = hasPermission("departments", "create");

  useEffect(() => {
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    setLoading(true);
    try {
      const res = await api.get("/departments");
      setDepartments(res.data.data);
    } catch (err: any) {
      console.error(err);
      toast({
        title: "Error loading departments",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.code.trim()) return;

    try {
      await api.post("/departments", {
        name: formData.name.trim(),
        code: formData.code.trim().toUpperCase(),
      });

      toast({ title: "Department created successfully", variant: "success" });
      setIsAddOpen(false);
      resetForm();
      fetchDepartments();
    } catch (err: any) {
      toast({
        title: err.response?.data?.message || "Failed to create department",
        variant: "destructive",
      });
    }
  };

  const handleEditTrigger = (dept: Department) => {
    setActiveDept(dept);
    setFormData({
      name: dept.name,
      code: dept.code,
    });
    setIsEditOpen(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDept || !formData.name.trim() || !formData.code.trim()) return;

    try {
      await api.put(`/departments/${activeDept.id}`, {
        name: formData.name.trim(),
        code: formData.code.trim().toUpperCase(),
      });

      toast({ title: "Department updated successfully", variant: "success" });
      setIsEditOpen(false);
      setActiveDept(null);
      resetForm();
      fetchDepartments();
    } catch (err: any) {
      toast({
        title: err.response?.data?.message || "Failed to update department",
        variant: "destructive",
      });
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      code: "",
    });
  };

  const handleDeleteTrigger = (id: string) => {
    setDeleteId(id);
    setIsDeleteOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteId) return;

    try {
      await api.delete(`/departments/${deleteId}`);
      toast({ title: "Department deleted successfully", variant: "success" });
      fetchDepartments();
    } catch (err: any) {
      toast({
        title: err.response?.data?.message || "Failed to delete department. Ensure no active user accounts link to this business unit.",
        variant: "destructive",
      });
    }
  };

  const columns: Column<Department>[] = [
    {
      header: "Department Name",
      accessorKey: "name",
      cell: (row) => (
        <div className="flex items-center space-x-2">
          <Building className="h-4 w-4 text-blue-450" />
          <span className="font-semibold text-slate-200">{row.name}</span>
        </div>
      ),
    },
    {
      header: "Department Code",
      accessorKey: "code",
      cell: (row) => (
        <div className="flex items-center space-x-1 text-xs text-slate-350">
          <FileCode className="h-3.5 w-3.5 text-slate-550 shrink-0" />
          <span className="font-mono">{row.code}</span>
        </div>
      ),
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
              title="Edit Department"
            >
              <Edit className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => handleDeleteTrigger(row.id)}
              className="h-8 w-8 text-rose-500 hover:bg-rose-955/20"
              title="Delete Department"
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
        title="Company Departments"
        description="Organize business units and allocate physical equipment accountability."
      >
        {canManage && (
          <Button onClick={() => setIsAddOpen(true)} size="sm" className="shadow-glass-glow">
            <Plus className="h-4 w-4 mr-1.5" /> Add Department
          </Button>
        )}
      </PageHeader>

      <DataTable
        data={departments}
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
      <Dialog open={isAddOpen} onOpenChange={(open) => { setIsAddOpen(open); if (!open) resetForm(); }}>
        <DialogContent className="bg-slate-950 border border-slate-800 text-slate-200 max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-white">Create Department</DialogTitle>
            <DialogDescription>Add a new corporate business unit.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddSubmit} className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <Label htmlFor="name">Department Name *</Label>
              <Input
                id="name"
                placeholder="e.g. Engineering, Sales & Dev..."
                required
                value={formData.name}
                onChange={handleInputChange}
                className="bg-slate-900 border-slate-800 text-slate-100"
              />
            </div>
            
            <div className="space-y-1.5">
              <Label htmlFor="code">Department Code (Uppercase) *</Label>
              <Input
                id="code"
                placeholder="e.g. ENG, SALES, FIN..."
                required
                value={formData.code}
                onChange={handleInputChange}
                className="bg-slate-900 border-slate-800 text-slate-100 font-mono"
              />
            </div>

            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={() => setIsAddOpen(false)} className="border-slate-855 hover:bg-slate-900 hover:text-white">
                Cancel
              </Button>
              <Button type="submit" className="shadow-glass-glow">Create Department</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={isEditOpen} onOpenChange={(open) => { setIsEditOpen(open); if (!open) { setActiveDept(null); resetForm(); } }}>
        <DialogContent className="bg-slate-950 border border-slate-800 text-slate-200 max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-white">Edit Department</DialogTitle>
            <DialogDescription>Modify department name or reference code tags.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleEditSubmit} className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <Label htmlFor="name">Department Name *</Label>
              <Input
                id="name"
                required
                value={formData.name}
                onChange={handleInputChange}
                className="bg-slate-900 border-slate-800 text-slate-100"
              />
            </div>
            
            <div className="space-y-1.5">
              <Label htmlFor="code">Department Code (Uppercase) *</Label>
              <Input
                id="code"
                required
                value={formData.code}
                onChange={handleInputChange}
                className="bg-slate-900 border-slate-800 text-slate-100 font-mono"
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
        title="Delete Department"
        description="Are you sure you want to delete this department? This operation is permanent."
        confirmLabel="Delete Department"
        isDestructive={true}
      />
    </div>
  );
}
