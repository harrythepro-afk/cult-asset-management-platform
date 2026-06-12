"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { AssetFilters } from "@/components/assets/asset-filters";
import { AssetTable } from "@/components/assets/asset-table";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { Asset, Category, Location } from "@/types";
import { useAuth } from "@/contexts/auth-context";
import { Plus, QrCode } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";

export default function AssetsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { hasPermission } = useAuth();
  const { toast } = useToast();

  const canCreate = hasPermission("assets", "create");

  // State definitions
  const [assets, setAssets] = useState<Asset[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [locations, setLocationList] = useState<Location[]>([]);
  const [loading, setLoading] = useState(true);

  // Pagination & Sorting State
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [limit, setLimit] = useState(10);
  const [sortKey, setSortKey] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  // Filter state
  const [filters, setFilters] = useState({
    search: searchParams?.get("search") || "",
    categoryId: "all",
    locationId: "all",
    status: "all",
    condition: "all",
  });

  // Deletion confirm state
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  // Load categories and locations once
  useEffect(() => {
    fetchMetadata();
  }, []);

  // Reload assets when filters, page, sorting changes
  useEffect(() => {
    fetchAssets();
  }, [filters, currentPage, limit, sortKey, sortOrder]);

  const fetchMetadata = async () => {
    try {
      const [categoriesRes, locationsRes] = await Promise.all([
        api.get("/categories"),
        api.get("/locations"),
      ]);
      setCategories(categoriesRes.data.data);
      setLocationList(locationsRes.data.data);
    } catch (err) {
      console.error("Failed to load metadata", err);
    }
  };

  const fetchAssets = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams();
      if (filters.search) queryParams.append("search", filters.search);
      if (filters.categoryId !== "all") queryParams.append("categoryId", filters.categoryId);
      if (filters.locationId !== "all") queryParams.append("locationId", filters.locationId);
      if (filters.status !== "all") queryParams.append("status", filters.status);
      if (filters.condition !== "all") queryParams.append("condition", filters.condition);
      
      queryParams.append("page", currentPage.toString());
      queryParams.append("limit", limit.toString());
      queryParams.append("sortBy", sortKey);
      queryParams.append("sortOrder", sortOrder);

      const res = await api.get(`/assets?${queryParams.toString()}`);
      setAssets(res.data.data);
      
      // Handle page metadata if available, otherwise estimate
      const meta = res.data.meta;
      if (meta) {
        setTotalPages(meta.totalPages);
      } else {
        setTotalPages(Math.ceil(res.data.data.length / limit) || 1);
      }
    } catch (err: any) {
      console.error("Failed to fetch assets", err);
      toast({
        title: "Error loading assets",
        description: "Could not fetch assets from backend API.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key: string, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setCurrentPage(1); // Reset to page 1 on filter
  };

  const handleClearFilters = () => {
    setFilters({
      search: "",
      categoryId: "all",
      locationId: "all",
      status: "all",
      condition: "all",
    });
    setCurrentPage(1);
  };

  const handleSortChange = (key: string, order: "asc" | "desc") => {
    setSortKey(key);
    setSortOrder(order);
  };

  const handleDeleteTrigger = (id: string) => {
    setDeleteId(id);
    setIsDeleteOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteId) return;
    try {
      await api.delete(`/assets/${deleteId}`);
      toast({ title: "Asset deleted successfully", variant: "success" });
      fetchAssets();
    } catch (err: any) {
      toast({
        title: err.response?.data?.message || "Failed to delete asset",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Asset Inventory"
        description="Search, scan, filter and organize company hardware inventory"
      >
        <Button asChild variant="outline" size="sm" className="border-slate-800 text-slate-300 hover:bg-slate-900">
          <Link href="/assets/scan">
            <QrCode className="h-4 w-4 mr-1.5 text-blue-400" /> Scan QR Tag
          </Link>
        </Button>
        {canCreate && (
          <Button asChild size="sm" className="shadow-glass-glow">
            <Link href="/assets/new">
              <Plus className="h-4 w-4 mr-1.5" /> Register Asset
            </Link>
          </Button>
        )}
      </PageHeader>

      {/* Dynamic Filters Section */}
      <AssetFilters
        categories={categories}
        locations={locations}
        filters={filters}
        onFilterChange={handleFilterChange}
        onClearFilters={handleClearFilters}
      />

      {/* Asset Data Table */}
      <AssetTable
        assets={assets}
        isLoading={loading}
        onDelete={handleDeleteTrigger}
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
        sortKey={sortKey}
        sortOrder={sortOrder}
        onSortChange={handleSortChange}
        limit={limit}
        onLimitChange={setLimit}
      />

      {/* Reusable Confirm Dialog */}
      <ConfirmDialog
        isOpen={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        onConfirm={handleDeleteConfirm}
        title="Delete Asset"
        description="Are you sure you want to delete this asset? This will remove all bookings, return files, and maintenance logs related to this equipment. This action is irreversible."
        confirmLabel="Delete Asset"
        isDestructive={true}
      />
    </div>
  );
}
