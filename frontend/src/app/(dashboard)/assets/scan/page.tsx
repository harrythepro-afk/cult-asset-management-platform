"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { QRScanner } from "@/components/assets/qr-scanner";
import { api } from "@/lib/api";
import { useToast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Search } from "lucide-react";

export default function QRScanPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [resolving, setResolving] = useState(false);
  const [manualTag, setManualTag] = useState("");

  const handleScanSuccess = async (scannedText: string) => {
    // Determine if scannedText is a full URL or just a tag string
    let tag = scannedText.trim();
    if (tag.includes("/assets/")) {
      const parts = tag.split("/assets/");
      const possibleIdOrTag = parts[parts.length - 1];
      if (possibleIdOrTag) {
        // If it's a UUID, redirect straight to detail page
        if (possibleIdOrTag.match(/^[0-9a-fA-F-]{36}$/)) {
          router.push(`/assets/${possibleIdOrTag}`);
          return;
        }
        tag = possibleIdOrTag;
      }
    }

    resolveAssetTag(tag);
  };

  const resolveAssetTag = async (tag: string) => {
    setResolving(true);
    try {
      const res = await api.get(`/assets/tag/${tag}`);
      const asset = res.data.data;
      
      toast({
        title: "Asset Identified!",
        description: `Found: ${asset.name} (${asset.assetTag})`,
        variant: "success",
      });

      router.push(`/assets/${asset.id}`);
    } catch (err: any) {
      console.error(err);
      toast({
        title: "Scan Resolution Error",
        description: err.response?.data?.message || `No asset found with tag ID "${tag}".`,
        variant: "destructive",
      });
    } finally {
      setResolving(false);
    }
  };

  const handleManualSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualTag.trim()) {
      resolveAssetTag(manualTag.trim());
    }
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div className="flex items-center space-x-2">
        <Button variant="ghost" size="sm" onClick={() => router.back()} className="text-slate-400 hover:text-white">
          <ArrowLeft className="h-4 w-4 mr-1" /> Back
        </Button>
      </div>

      <PageHeader
        title="Asset QR Code Scanner"
        description="Scan code tags using your device camera or enter asset tag codes manually to look up items."
      />

      {resolving ? (
        <div className="flex flex-col items-center justify-center py-12 space-y-4 bg-slate-950/20 border border-slate-900 rounded-2xl h-80">
          <div className="h-8 w-8 animate-spin rounded-full border border-blue-500 border-t-transparent" />
          <p className="text-sm text-slate-400 font-semibold">Resolving scanned tag details...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {/* Camera Scanner */}
          <QRScanner onScanSuccess={handleScanSuccess} />

          {/* Manual Entry Fallback */}
          <div className="border border-slate-850 bg-slate-950/40 backdrop-blur-md rounded-xl p-6 shadow-glass max-w-md mx-auto w-full">
            <h3 className="text-xs font-semibold text-slate-400 uppercase mb-4">Or Enter Code Manually</h3>
            <form onSubmit={handleManualSearch} className="flex gap-2">
              <div className="flex-1 relative">
                <Input
                  placeholder="e.g. AST-123456"
                  value={manualTag}
                  onChange={(e) => setManualTag(e.target.value)}
                  className="bg-slate-900/40 border-slate-800 text-slate-100 h-9 text-xs"
                />
              </div>
              <Button type="submit" size="sm" className="h-9 text-xs font-semibold shrink-0 shadow-glass-glow">
                <Search className="h-3.5 w-3.5 mr-1" /> Search
              </Button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
