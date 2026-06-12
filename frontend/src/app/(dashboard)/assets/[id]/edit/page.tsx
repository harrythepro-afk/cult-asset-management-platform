"use client";

import React, { useState, useEffect, use } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { AssetForm } from "@/components/assets/asset-form";
import { api } from "@/lib/api";
import { Asset, Category, Location, Vendor } from "@/types";
import { useToast } from "@/components/ui/use-toast";

interface EditAssetPageProps {
  params: Promise<{ id: string }>;
}

export default function EditAssetPage({ params }: EditAssetPageProps) {
  const resolvedParams = use(params);
  const { id } = resolvedParams;
  const { toast } = useToast();

  const [asset, setAsset] = useState<Asset | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMetadataAndAsset();
  }, [id]);

  const fetchMetadataAndAsset = async () => {
    setLoading(true);
    try {
      const [assetRes, categoriesRes, locationsRes, vendorsRes] = await Promise.all([
        api.get(`/assets/${id}`),
        api.get("/categories"),
        api.get("/locations"),
        api.get("/vendors"),
      ]);
      
      setAsset(assetRes.data.data);
      setCategories(categoriesRes.data.data);
      setLocations(locationsRes.data.data);
      setVendors(vendorsRes.data.data);
    } catch (err: any) {
      console.error("Failed to load edit metadata", err);
      toast({
        title: "Error loading assets details",
        description: err.response?.data?.message || "Could not retrieve asset file parameters.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader title="Edit Asset" description="Loading asset editor files..." />
        <div className="max-w-4xl mx-auto h-[400px] rounded-xl bg-slate-900/40 border border-slate-800 animate-pulse" />
      </div>
    );
  }

  if (!asset) {
    return (
      <div className="py-12 text-center text-slate-500">
        <p className="text-sm font-semibold">Asset not found</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <PageHeader
        title="Edit Asset Details"
        description={`Modify information and registry configurations for ${asset.name}`}
      />
      
      <AssetForm
        initialData={asset}
        categories={categories}
        locations={locations}
        vendors={vendors}
        isEdit={true}
      />
    </div>
  );
}
