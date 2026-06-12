"use client";

import React, { useState, useEffect } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { AssetForm } from "@/components/assets/asset-form";
import { TableSkeleton } from "@/components/shared/loading";
import { api } from "@/lib/api";
import { Category, Location, Vendor } from "@/types";

export default function NewAssetPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMetadata();
  }, []);

  const fetchMetadata = async () => {
    try {
      const [categoriesRes, locationsRes, vendorsRes] = await Promise.all([
        api.get("/categories"),
        api.get("/locations"),
        api.get("/vendors"),
      ]);
      setCategories(categoriesRes.data.data);
      setLocations(locationsRes.data.data);
      setVendors(vendorsRes.data.data);
    } catch (err) {
      console.error("Failed to load metadata in new asset page", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader title="Register New Asset" description="Fill details to add equipment to physical inventory" />
        <div className="max-w-4xl mx-auto h-[400px] rounded-xl bg-slate-900/40 border border-slate-800 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <PageHeader
        title="Register New Asset"
        description="Register a new hardware piece or business asset into the system database"
      />
      <AssetForm
        categories={categories}
        locations={locations}
        vendors={vendors}
        isEdit={false}
      />
    </div>
  );
}
