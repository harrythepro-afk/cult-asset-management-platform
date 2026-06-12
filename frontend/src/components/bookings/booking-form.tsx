"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Asset } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import { api } from "@/lib/api";
import { Calendar, Laptop, AlertCircle } from "lucide-react";

interface BookingFormProps {
  assets: Asset[];
  selectedAssetId?: string;
}

export const BookingForm: React.FC<BookingFormProps> = ({
  assets,
  selectedAssetId,
}) => {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    assetId: selectedAssetId || "",
    startDate: "",
    endDate: "",
    purpose: "",
  });

  const selectedAsset = assets.find((a) => a.id === formData.assetId);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (value: string) => {
    setFormData((prev) => ({ ...prev, assetId: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.assetId) {
      toast({ title: "Please select an asset to reserve", variant: "destructive" });
      return;
    }
    if (!formData.startDate) {
      toast({ title: "Start Date is required", variant: "destructive" });
      return;
    }
    if (!formData.endDate) {
      toast({ title: "End Date is required", variant: "destructive" });
      return;
    }
    if (new Date(formData.startDate) > new Date(formData.endDate)) {
      toast({ title: "Start Date cannot be after End Date", variant: "destructive" });
      return;
    }
    if (!formData.purpose.trim()) {
      toast({ title: "Please state the purpose of booking", variant: "destructive" });
      return;
    }

    setLoading(true);
    try {
      await api.post("/bookings", {
        assetId: formData.assetId,
        startDate: new Date(formData.startDate).toISOString(),
        endDate: new Date(formData.endDate).toISOString(),
        purpose: formData.purpose,
      });

      toast({ title: "Booking request submitted successfully", variant: "success" });
      router.push("/bookings");
      router.refresh();
    } catch (err: any) {
      toast({
        title: err.response?.data?.message || "Failed to submit booking request",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-4xl mx-auto">
      {/* Form Container */}
      <form onSubmit={handleSubmit} className="lg:col-span-2 space-y-5 border border-slate-800 bg-slate-950/20 backdrop-blur-md rounded-xl p-6 shadow-glass">
        <div className="space-y-1.5">
          <Label htmlFor="assetId">Select Asset *</Label>
          <Select
            value={formData.assetId}
            onValueChange={handleSelectChange}
            disabled={!!selectedAssetId}
          >
            <SelectTrigger className="bg-slate-900/40 border-slate-800 text-slate-200">
              <SelectValue placeholder="Choose an available asset..." />
            </SelectTrigger>
            <SelectContent className="bg-slate-950 border border-slate-800 text-slate-200 max-h-56">
              {assets
                .filter((a) => a.status === "AVAILABLE" || a.id === selectedAssetId)
                .map((a) => (
                  <SelectItem key={a.id} value={a.id}>
                    {a.name} ({a.assetTag})
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="startDate">Start Date *</Label>
            <Input
              id="startDate"
              name="startDate"
              type="date"
              min={new Date().toISOString().split("T")[0]}
              value={formData.startDate}
              onChange={handleChange}
              className="bg-slate-900/40 border-slate-800 text-slate-100"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="endDate">End Date *</Label>
            <Input
              id="endDate"
              name="endDate"
              type="date"
              min={formData.startDate || new Date().toISOString().split("T")[0]}
              value={formData.endDate}
              onChange={handleChange}
              className="bg-slate-900/40 border-slate-800 text-slate-100"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="purpose">Purpose / Project details *</Label>
          <Textarea
            id="purpose"
            name="purpose"
            placeholder="State why this equipment is needed, client project name, or travel scope..."
            value={formData.purpose}
            onChange={handleChange}
            rows={4}
            className="bg-slate-900/40 border-slate-800 text-slate-100"
          />
        </div>

        <div className="flex justify-end space-x-3 pt-4 border-t border-slate-900">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.back()}
            disabled={loading}
            className="border-slate-800 hover:bg-slate-900 hover:text-white"
          >
            Cancel
          </Button>
          <Button type="submit" disabled={loading} className="shadow-glass-glow">
            {loading ? "Submitting request..." : "Request Booking"}
          </Button>
        </div>
      </form>

      {/* Selected Asset Details Sidebar */}
      <div className="col-span-1">
        {selectedAsset ? (
          <Card className="border-slate-800 bg-slate-950/40 backdrop-blur-md shadow-glass">
            <div className="p-4 border-b border-slate-850">
              <h3 className="text-sm font-semibold text-slate-200 flex items-center">
                <Laptop className="h-4 w-4 mr-2 text-blue-500" />
                Equipment Selected
              </h3>
            </div>
            <CardContent className="p-4 space-y-4 text-xs">
              <div className="h-32 w-full rounded-lg bg-slate-900 border border-slate-800 overflow-hidden flex items-center justify-center">
                {selectedAsset.imageUrl ? (
                  <img
                    src={selectedAsset.imageUrl.startsWith("http") ? selectedAsset.imageUrl : `${process.env.NEXT_PUBLIC_API_URL?.replace("/api", "")}${selectedAsset.imageUrl}`}
                    alt={selectedAsset.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Laptop className="h-10 w-10 text-slate-700" />
                )}
              </div>
              
              <div className="space-y-2">
                <div>
                  <span className="text-slate-550 block">Name</span>
                  <span className="font-semibold text-slate-200">{selectedAsset.name}</span>
                </div>
                <div>
                  <span className="text-slate-550 block">Asset Tag</span>
                  <span className="font-semibold text-slate-200">{selectedAsset.assetTag}</span>
                </div>
                <div>
                  <span className="text-slate-550 block">Condition</span>
                  <span className="font-semibold text-slate-200">
                    {selectedAsset.condition.replace(/_/g, " ").toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase())}
                  </span>
                </div>
                {selectedAsset.description && (
                  <div>
                    <span className="text-slate-550 block">Specs</span>
                    <span className="text-slate-400 leading-normal line-clamp-3">{selectedAsset.description}</span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="border border-slate-850 border-dashed rounded-xl p-6 text-center text-xs text-slate-550 flex flex-col items-center justify-center space-y-2 bg-slate-950/10 min-h-[200px]">
            <AlertCircle className="h-6 w-6 text-slate-700" />
            <span>Select an asset to view details and check availability stats.</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default BookingForm;
