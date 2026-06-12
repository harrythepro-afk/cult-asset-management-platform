"use client";

import React, { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { BookingForm } from "@/components/bookings/booking-form";
import { api } from "@/lib/api";
import { Asset } from "@/types";

export default function NewBookingPage() {
  const searchParams = useSearchParams();
  const selectedAssetId = searchParams?.get("assetId") || undefined;

  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAvailableAssets();
  }, []);

  const fetchAvailableAssets = async () => {
    try {
      // Pull first 50 available assets to let the user select
      const res = await api.get("/assets?limit=50&status=AVAILABLE");
      setAssets(res.data.data);
    } catch (err) {
      console.error("Failed to load available assets", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 max-w-4xl mx-auto">
        <PageHeader title="Book Equipment" description="Loading equipment inventory..." />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-[350px] rounded-xl bg-slate-900/40 animate-pulse border border-slate-800" />
          <div className="h-[200px] rounded-xl bg-slate-900/40 animate-pulse border border-slate-800" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <PageHeader
        title="Reserve Company Asset"
        description="Book hardware equipment for client meetings, field testings, or project development schedules."
      />
      <BookingForm
        assets={assets}
        selectedAssetId={selectedAssetId}
      />
    </div>
  );
}
