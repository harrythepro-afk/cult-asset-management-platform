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
import { Category } from "@/types";
import { useAuth } from "@/contexts/auth-context";
import { Plus, Tag, Trash2, Edit } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";

export default function CategoriesPage() {
  const { hasPermission } = useAuth();
  const { toast } = useToast();

  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<Category | null>(null);
  const [categoryName, setCategoryName] = useState("");
  const [categoryDesc, setCategoryDesc] = useState("");

  // Deletion state
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const canManage = hasPermission("categories", "create");

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await api.get("/categories");
      setCategories(res.data.data);
    } catch (err: any) {
      console.error(err);
      toast({
        title: "Error loading categories",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryName.trim()) return;

    try {
      await api.post("/categories", {
        name: categoryName.trim(),
        description: categoryDesc.trim() || undefined,
      });

      toast({ title: "Category created successfully", variant: "success" });
      setIsAddOpen(false);
      setCategoryName("");
      setCategoryDesc("");
      fetchCategories();
    } catch (err: any) {
      toast({
        title: err.response?.data?.message || "Failed to create category",
        variant: "destructive",
      });
    }
  };

  const handleEditTrigger = (cat: Category) => {
    setActiveCategory(cat);
    setCategoryName(cat.name);
    setCategoryDesc(cat.description || "");
    setIsEditOpen(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCategory || !categoryName.trim()) return;

    try {
      await api.put(`/categories/${activeCategory.id}`, {
        name: categoryName.trim(),
        description: categoryDesc.trim() || undefined,
      });

      toast({ title: "Category updated successfully", variant: "success" });
      setIsEditOpen(false);
      setActiveCategory(null);
      setCategoryName("");
      setCategoryDesc("");
      fetchCategories();
    } catch (err: any) {
      toast({
        title: err.response?.data?.message || "Failed to update category",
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
      await api.delete(`/categories/${deleteId}`);
      toast({ title: "Category deleted successfully", variant: "success" });
      fetchCategories();
    } catch (err: any) {
      toast({
        title: err.response?.data?.message || "Failed to delete category. Ensure it contains no active assets.",
        variant: "destructive",
      });
    }
  };

  const columns: Column<Category>[] = [
    {
      header: "Category Name",
      accessorKey: "name",
      cell: (row) => (
        <div className="flex items-center space-x-2">
          <Tag className="h-4 w-4 text-blue-400" />
          <span className="font-semibold text-slate-200">{row.name}</span>
        </div>
      ),
    },
    {
      header: "Description",
      accessorKey: "description",
      cell: (row) => <span className="text-xs text-slate-400">{row.description || "-"}</span>,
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
              title="Edit Category"
            >
              <Edit className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => handleDeleteTrigger(row.id)}
              className="h-8 w-8 text-rose-500 hover:bg-rose-955/20"
              title="Delete Category"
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
        title="Asset Categories"
        description="Configure hardware asset categories and classification schemes."
      >
        {canManage && (
          <Button onClick={() => setIsAddOpen(true)} size="sm" className="shadow-glass-glow">
            <Plus className="h-4 w-4 mr-1.5" /> Add Category
          </Button>
        )}
      </PageHeader>

      <DataTable
        data={categories}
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
            <DialogTitle className="text-white">Add New Category</DialogTitle>
            <DialogDescription>Create a classification tag for assets.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddSubmit} className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <Label htmlFor="cat-name">Category Name *</Label>
              <Input
                id="cat-name"
                placeholder="e.g. Laptops, Server Units..."
                value={categoryName}
                onChange={(e) => setCategoryName(e.target.value)}
                className="bg-slate-900 border-slate-800 text-slate-100"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cat-desc">Description</Label>
              <Input
                id="cat-desc"
                placeholder="Brief description of hardware specs categorized..."
                value={categoryDesc}
                onChange={(e) => setCategoryDesc(e.target.value)}
                className="bg-slate-900 border-slate-800 text-slate-100"
              />
            </div>
            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={() => setIsAddOpen(false)} className="border-slate-850 hover:bg-slate-900 hover:text-white">
                Cancel
              </Button>
              <Button type="submit" className="shadow-glass-glow">Create Category</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="bg-slate-950 border border-slate-800 text-slate-200 max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-white">Edit Category</DialogTitle>
            <DialogDescription>Modify category names or descriptions.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleEditSubmit} className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <Label htmlFor="edit-name">Category Name *</Label>
              <Input
                id="edit-name"
                value={categoryName}
                onChange={(e) => setCategoryName(e.target.value)}
                className="bg-slate-900 border-slate-800 text-slate-100"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-desc">Description</Label>
              <Input
                id="edit-desc"
                value={categoryDesc}
                onChange={(e) => setCategoryDesc(e.target.value)}
                className="bg-slate-900 border-slate-800 text-slate-100"
              />
            </div>
            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={() => setIsEditOpen(false)} className="border-slate-850 hover:bg-slate-900 hover:text-white">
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
        title="Delete Category"
        description="Are you sure you want to delete this category? This operation is permanent."
        confirmLabel="Delete Category"
        isDestructive={true}
      />
    </div>
  );
}
