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
import { Vendor } from "@/types";
import { useAuth } from "@/contexts/auth-context";
import { Plus, Truck, Trash2, Edit, Phone, Mail, User } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";

export default function VendorsPage() {
  const { hasPermission } = useAuth();
  const { toast } = useToast();

  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [activeVendor, setActiveVendor] = useState<Vendor | null>(null);
  
  const [formData, setFormData] = useState({
    name: "",
    contactPerson: "",
    email: "",
    phone: "",
    address: "",
  });

  // Deletion state
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const canManage = hasPermission("vendors", "create");

  useEffect(() => {
    fetchVendors();
  }, []);

  const fetchVendors = async () => {
    setLoading(true);
    try {
      const res = await api.get("/vendors");
      setVendors(res.data.data);
    } catch (err: any) {
      console.error(err);
      toast({
        title: "Error loading vendors",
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
    if (!formData.name.trim()) return;

    try {
      await api.post("/vendors", {
        name: formData.name.trim(),
        contactPerson: formData.contactPerson.trim() || null,
        email: formData.email.trim() || null,
        phone: formData.phone.trim() || null,
        address: formData.address.trim() || null,
      });

      toast({ title: "Vendor profile registered", variant: "success" });
      setIsAddOpen(false);
      resetForm();
      fetchVendors();
    } catch (err: any) {
      toast({
        title: err.response?.data?.message || "Failed to register vendor",
        variant: "destructive",
      });
    }
  };

  const handleEditTrigger = (vendor: Vendor) => {
    setActiveVendor(vendor);
    setFormData({
      name: vendor.name,
      contactPerson: vendor.contactPerson || "",
      email: vendor.email || "",
      phone: vendor.phone || "",
      address: vendor.address || "",
    });
    setIsEditOpen(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeVendor || !formData.name.trim()) return;

    try {
      await api.put(`/vendors/${activeVendor.id}`, {
        name: formData.name.trim(),
        contactPerson: formData.contactPerson.trim() || null,
        email: formData.email.trim() || null,
        phone: formData.phone.trim() || null,
        address: formData.address.trim() || null,
      });

      toast({ title: "Vendor profile updated", variant: "success" });
      setIsEditOpen(false);
      setActiveVendor(null);
      resetForm();
      fetchVendors();
    } catch (err: any) {
      toast({
        title: err.response?.data?.message || "Failed to update vendor",
        variant: "destructive",
      });
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      contactPerson: "",
      email: "",
      phone: "",
      address: "",
    });
  };

  const handleDeleteTrigger = (id: string) => {
    setDeleteId(id);
    setIsDeleteOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteId) return;

    try {
      await api.delete(`/vendors/${deleteId}`);
      toast({ title: "Vendor deleted successfully", variant: "success" });
      fetchVendors();
    } catch (err: any) {
      toast({
        title: err.response?.data?.message || "Failed to delete vendor. Ensure no active assets reference this distributor.",
        variant: "destructive",
      });
    }
  };

  const columns: Column<Vendor>[] = [
    {
      header: "Vendor / Provider",
      accessorKey: "name",
      cell: (row) => (
        <div className="flex items-center space-x-2">
          <Truck className="h-4 w-4 text-blue-450" />
          <span className="font-semibold text-slate-200">{row.name}</span>
        </div>
      ),
    },
    {
      header: "Contact Person",
      accessorKey: "contactPerson",
      cell: (row) => (
        <div className="flex items-center space-x-1.5 text-xs text-slate-350">
          {row.contactPerson ? (
            <>
              <User className="h-3.5 w-3.5 text-slate-550 shrink-0" />
              <span>{row.contactPerson}</span>
            </>
          ) : (
            "-"
          )}
        </div>
      ),
    },
    {
      header: "Contact Details",
      cell: (row) => (
        <div className="text-[11px] text-slate-400 leading-normal">
          {row.email && (
            <div className="flex items-center space-x-1 text-slate-300">
              <Mail className="h-3 w-3 text-slate-500 shrink-0" />
              <span>{row.email}</span>
            </div>
          )}
          {row.phone && (
            <div className="flex items-center space-x-1 text-slate-300">
              <Phone className="h-3 w-3 text-slate-500 shrink-0" />
              <span>{row.phone}</span>
            </div>
          )}
        </div>
      ),
    },
    {
      header: "Address",
      accessorKey: "address",
      cell: (row) => <span className="text-xs text-slate-400 line-clamp-1">{row.address || "-"}</span>,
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
              title="Edit Vendor"
            >
              <Edit className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => handleDeleteTrigger(row.id)}
              className="h-8 w-8 text-rose-500 hover:bg-rose-955/20"
              title="Delete Vendor"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <PageHeader
        title="Distributors & Vendors"
        description="Register and manage IT procurement vendors, support lines, and corporate purchase contacts."
      >
        {canManage && (
          <Button onClick={() => setIsAddOpen(true)} size="sm" className="shadow-glass-glow">
            <Plus className="h-4 w-4 mr-1.5" /> Add Vendor
          </Button>
        )}
      </PageHeader>

      <DataTable
        data={vendors}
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
        <DialogContent className="bg-slate-950 border border-slate-800 text-slate-200 max-w-md">
          <DialogHeader>
            <DialogTitle className="text-white">Register Vendor Profile</DialogTitle>
            <DialogDescription>Create contacts for corporate IT support channels.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddSubmit} className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <Label htmlFor="name">Vendor Company Name *</Label>
              <Input
                id="name"
                placeholder="e.g. Apple Inc., CDW Warehouse..."
                required
                value={formData.name}
                onChange={handleInputChange}
                className="bg-slate-900 border-slate-800 text-slate-100"
              />
            </div>
            
            <div className="space-y-1.5">
              <Label htmlFor="contactPerson">Support Contact Person</Label>
              <Input
                id="contactPerson"
                placeholder="e.g. John Doe (Account Manager)..."
                value={formData.contactPerson}
                onChange={handleInputChange}
                className="bg-slate-900 border-slate-800 text-slate-100"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="email">Support Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="e.g. business-support@apple.com"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="bg-slate-900 border-slate-800 text-slate-100"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="phone">Support Phone</Label>
                <Input
                  id="phone"
                  placeholder="e.g. 1-800-MY-APPLE"
                  value={formData.phone}
                  onChange={handleInputChange}
                  className="bg-slate-900 border-slate-800 text-slate-100"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="address">Procurement Address</Label>
              <Input
                id="address"
                placeholder="Corporate billing or physical shipping address..."
                value={formData.address}
                onChange={handleInputChange}
                className="bg-slate-900 border-slate-800 text-slate-100"
              />
            </div>

            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={() => setIsAddOpen(false)} className="border-slate-855 hover:bg-slate-900 hover:text-white">
                Cancel
              </Button>
              <Button type="submit" className="shadow-glass-glow">Register Vendor</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={isEditOpen} onOpenChange={(open) => { setIsEditOpen(open); if (!open) { setActiveVendor(null); resetForm(); } }}>
        <DialogContent className="bg-slate-950 border border-slate-800 text-slate-200 max-w-md">
          <DialogHeader>
            <DialogTitle className="text-white">Edit Vendor Profile</DialogTitle>
            <DialogDescription>Modify vendor phone, names, or physical locations.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleEditSubmit} className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <Label htmlFor="name">Vendor Company Name *</Label>
              <Input
                id="name"
                required
                value={formData.name}
                onChange={handleInputChange}
                className="bg-slate-900 border-slate-800 text-slate-100"
              />
            </div>
            
            <div className="space-y-1.5">
              <Label htmlFor="contactPerson">Support Contact Person</Label>
              <Input
                id="contactPerson"
                value={formData.contactPerson}
                onChange={handleInputChange}
                className="bg-slate-900 border-slate-800 text-slate-100"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="email">Support Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="bg-slate-900 border-slate-800 text-slate-100"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="phone">Support Phone</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  className="bg-slate-900 border-slate-800 text-slate-100"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="address">Procurement Address</Label>
              <Input
                id="address"
                value={formData.address}
                onChange={handleInputChange}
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
        title="Delete Vendor"
        description="Are you sure you want to delete this vendor profile? This action cannot be undone."
        confirmLabel="Delete Vendor"
        isDestructive={true}
      />
    </div>
  );
}
