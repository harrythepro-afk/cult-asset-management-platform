"use client";

import React, { useState, useEffect, use } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { AssetDetail } from "@/components/assets/asset-detail";
import { DetailSkeleton } from "@/components/shared/loading";
import { api } from "@/lib/api";
import { Asset, AssetBooking, AssetIssue, AssetMaintenance } from "@/types";
import { useToast } from "@/components/ui/use-toast";

interface AssetDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function AssetDetailPage({ params }: AssetDetailPageProps) {
  const resolvedParams = use(params);
  const { id } = resolvedParams;
  const { toast } = useToast();

  const [asset, setAsset] = useState<Asset | null>(null);
  const [bookings, setBookings] = useState<AssetBooking[]>([]);
  const [issues, setIssues] = useState<AssetIssue[]>([]);
  const [maintenance, setMaintenance] = useState<AssetMaintenance[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAssetFullDetails();
  }, [id]);

  const fetchAssetFullDetails = async () => {
    setLoading(true);
    try {
      const [assetRes, bookingsRes, issuesRes, maintenanceRes] = await Promise.all([
        api.get(`/assets/${id}`),
        api.get(`/bookings?assetId=${id}`),
        api.get(`/issues?assetId=${id}`),
        api.get(`/maintenance?assetId=${id}`),
      ]);

      setAsset(assetRes.data.data);
      setBookings(bookingsRes.data.data || []);
      setIssues(issuesRes.data.data || []);
      setMaintenance(maintenanceRes.data.data || []);
    } catch (err: any) {
      console.error("Failed to load asset details", err);
      toast({
        title: "Error loading asset",
        description: err.response?.data?.message || "Could not retrieve asset data files.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader title="Asset Specifications" description="Loading detailed specification and timeline files..." />
        <DetailSkeleton />
      </div>
    );
  }

  if (!asset) {
    return (
      <div className="py-12 text-center text-slate-500">
        <p className="text-sm font-semibold">Asset not found</p>
        <p className="text-xs mt-1">The requested asset ID does not exist or has been deleted.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Asset Specifications"
        description={`Detailed view of asset details, histories, and QR tag for ${asset.name}`}
      />
      
      <AssetDetail
        asset={asset}
        bookings={bookings}
        issues={issues}
        maintenanceList={maintenance}
      />
    </div>
  );
}
