"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Asset, Category, Location, Vendor } from "@/types";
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
import { 
  ASSET_STATUS_OPTIONS, 
  ASSET_CONDITION_OPTIONS 
} from "@/lib/constants";
import { useToast } from "@/components/ui/use-toast";
import { api } from "@/lib/api";
import { CalendarIcon, UploadCloud, RefreshCw } from "lucide-react";

interface AssetFormProps {
  initialData?: Asset;
  categories: Category[];
  locations: Location[];
  vendors: Vendor[];
  isEdit?: boolean;
}

export const AssetForm: React.FC<AssetFormProps> = ({
  initialData,
  categories,
  locations,
  vendors,
  isEdit = false,
}) => {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(
    initialData?.imageUrl
      ? initialData.imageUrl.startsWith("http")
        ? initialData.imageUrl
        : `${process.env.NEXT_PUBLIC_API_URL?.replace("/api", "")}${initialData.imageUrl}`
      : null
  );

  const [formData, setFormData] = useState({
    name: initialData?.name || "",
    description: initialData?.description || "",
    assetTag: initialData?.assetTag || "",
    serialNumber: initialData?.serialNumber || "",
    qrCode: initialData?.qrCode || "",
    status: initialData?.status || "AVAILABLE",
    condition: initialData?.condition || "NEW",
    purchaseDate: initialData?.purchaseDate ? initialData.purchaseDate.split("T")[0] : "",
    purchaseCost: initialData?.purchaseCost || "",
    warrantyExpiry: initialData?.warrantyExpiry ? initialData.warrantyExpiry.split("T")[0] : "",
    categoryId: initialData?.categoryId || "",
    locationId: initialData?.locationId || "",
    vendorId: initialData?.vendorId || "",
    notes: initialData?.notes || "",
  });

  // Automatically generate Asset Tag & QR Code if creating a new asset
  useEffect(() => {
    if (!isEdit && !formData.assetTag) {
      const randTag = "AST-" + Math.floor(100000 + Math.random() * 900000);
      setFormData((prev) => ({
        ...prev,
        assetTag: randTag,
        qrCode: randTag, // Default QR Code matches the asset tag
      }));
    }
  }, [isEdit]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const regenerateTag = () => {
    const randTag = "AST-" + Math.floor(100000 + Math.random() * 900000);
    setFormData((prev) => ({
      ...prev,
      assetTag: randTag,
      qrCode: randTag,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      toast({ title: "Name is required", variant: "destructive" });
      return;
    }
    if (!formData.categoryId) {
      toast({ title: "Category is required", variant: "destructive" });
      return;
    }
    if (!formData.assetTag.trim()) {
      toast({ title: "Asset Tag is required", variant: "destructive" });
      return;
    }

    setLoading(true);

    try {
      // Prepare multipart form data for uploading files
      const data = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          data.append(key, value.toString());
        }
      });

      if (imageFile) {
        data.append("image", imageFile);
      }

      if (isEdit && initialData) {
        await api.put(`/assets/${initialData.id}`, data, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        toast({ title: "Asset updated successfully", variant: "success" });
      } else {
        await api.post("/assets", data, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        toast({ title: "Asset created successfully", variant: "success" });
      }

      router.push("/assets");
      router.refresh();
    } catch (error: any) {
      const errMsg = error.response?.data?.message || "Failed to save asset details";
      toast({ title: errMsg, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl border border-slate-800 bg-slate-950/20 backdrop-blur-md rounded-xl p-6 shadow-glass">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left Column: Core Asset Info */}
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="name">Asset Name *</Label>
            <Input
              id="name"
              name="name"
              placeholder="e.g. MacBook Pro 16-inch 2026"
              value={formData.name}
              onChange={handleChange}
              className="bg-slate-900/40 border-slate-800 text-slate-100"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              name="description"
              placeholder="Describe specifications, model details, CPU/RAM config..."
              value={formData.description}
              onChange={handleChange}
              rows={3}
              className="bg-slate-900/40 border-slate-800 text-slate-100"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="categoryId">Category *</Label>
              <Select
                value={formData.categoryId}
                onValueChange={(val) => handleSelectChange("categoryId", val)}
              >
                <SelectTrigger className="bg-slate-900/40 border-slate-800 text-slate-200">
                  <SelectValue placeholder="Select Category" />
                </SelectTrigger>
                <SelectContent className="bg-slate-950 border border-slate-800 text-slate-200">
                  {categories.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="locationId">Location</Label>
              <Select
                value={formData.locationId}
                onValueChange={(val) => handleSelectChange("locationId", val)}
              >
                <SelectTrigger className="bg-slate-900/40 border-slate-800 text-slate-200">
                  <SelectValue placeholder="Select Location" />
                </SelectTrigger>
                <SelectContent className="bg-slate-950 border border-slate-800 text-slate-200">
                  {locations.map((l) => (
                    <SelectItem key={l.id} value={l.id}>
                      {l.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="assetTag" className="flex justify-between items-center">
                <span>Asset Tag *</span>
                {!isEdit && (
                  <button
                    type="button"
                    onClick={regenerateTag}
                    className="text-[10px] text-blue-400 hover:text-blue-300 flex items-center"
                  >
                    <RefreshCw className="h-3 w-3 mr-1" /> Regenerate
                  </button>
                )}
              </Label>
              <Input
                id="assetTag"
                name="assetTag"
                value={formData.assetTag}
                onChange={handleChange}
                disabled={isEdit}
                className="bg-slate-900/40 border-slate-800 text-slate-100 disabled:opacity-50"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="serialNumber">Serial Number</Label>
              <Input
                id="serialNumber"
                name="serialNumber"
                placeholder="Manufacturer SN..."
                value={formData.serialNumber}
                onChange={handleChange}
                className="bg-slate-900/40 border-slate-800 text-slate-100"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="status">Status</Label>
              <Select
                value={formData.status}
                onValueChange={(val) => handleSelectChange("status", val)}
                disabled={!isEdit} // Block status changes outside operations if making a new asset
              >
                <SelectTrigger className="bg-slate-900/40 border-slate-800 text-slate-200 disabled:opacity-80">
                  <SelectValue placeholder="Select Status" />
                </SelectTrigger>
                <SelectContent className="bg-slate-950 border border-slate-800 text-slate-200">
                  {ASSET_STATUS_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="condition">Condition</Label>
              <Select
                value={formData.condition}
                onValueChange={(val) => handleSelectChange("condition", val)}
              >
                <SelectTrigger className="bg-slate-900/40 border-slate-800 text-slate-200">
                  <SelectValue placeholder="Select Condition" />
                </SelectTrigger>
                <SelectContent className="bg-slate-950 border border-slate-800 text-slate-200">
                  {ASSET_CONDITION_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Right Column: Financial details & upload */}
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label>Asset Image</Label>
            <div className="border border-slate-800 border-dashed rounded-lg p-4 bg-slate-900/20 text-center flex flex-col items-center justify-center relative hover:border-slate-700/60 transition-all duration-200 min-h-[160px]">
              {imagePreview ? (
                <div className="relative w-full h-36 rounded-md overflow-hidden">
                  <img
                    src={imagePreview}
                    alt="Asset preview"
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setImageFile(null);
                      setImagePreview(null);
                    }}
                    className="absolute top-2 right-2 bg-slate-950/80 border border-slate-800 hover:bg-slate-900 rounded-md p-1 text-xs text-rose-500 font-semibold"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <div className="space-y-2 py-4">
                  <UploadCloud className="h-10 w-10 text-slate-500 mx-auto" />
                  <div className="text-xs text-slate-400">
                    <label className="text-blue-400 hover:text-blue-300 font-semibold cursor-pointer">
                      <span>Upload image</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="sr-only"
                        onChange={handleFileChange}
                      />
                    </label>{" "}
                    or drag & drop
                  </div>
                  <p className="text-[10px] text-slate-600">PNG, JPG, WEBP up to 5MB</p>
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="purchaseCost">Purchase Cost ($)</Label>
              <Input
                id="purchaseCost"
                name="purchaseCost"
                type="number"
                step="0.01"
                placeholder="2499.00"
                value={formData.purchaseCost}
                onChange={handleChange}
                className="bg-slate-900/40 border-slate-800 text-slate-100"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="vendorId">Vendor</Label>
              <Select
                value={formData.vendorId}
                onValueChange={(val) => handleSelectChange("vendorId", val)}
              >
                <SelectTrigger className="bg-slate-900/40 border-slate-800 text-slate-200">
                  <SelectValue placeholder="Select Vendor" />
                </SelectTrigger>
                <SelectContent className="bg-slate-950 border border-slate-800 text-slate-200">
                  {vendors.map((v) => (
                    <SelectItem key={v.id} value={v.id}>
                      {v.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="purchaseDate">Purchase Date</Label>
              <div className="relative">
                <Input
                  id="purchaseDate"
                  name="purchaseDate"
                  type="date"
                  value={formData.purchaseDate}
                  onChange={handleChange}
                  className="bg-slate-900/40 border-slate-800 text-slate-100 block w-full"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="warrantyExpiry">Warranty Expiry</Label>
              <div className="relative">
                <Input
                  id="warrantyExpiry"
                  name="warrantyExpiry"
                  type="date"
                  value={formData.warrantyExpiry}
                  onChange={handleChange}
                  className="bg-slate-900/40 border-slate-800 text-slate-100 block w-full"
                />
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="notes">Internal Notes</Label>
            <Textarea
              id="notes"
              name="notes"
              placeholder="e.g. Purchased with AppleCare+, battery serviced on 2026..."
              value={formData.notes}
              onChange={handleChange}
              rows={2}
              className="bg-slate-900/40 border-slate-800 text-slate-100"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end space-x-3 pt-6 border-t border-slate-900">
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
          {loading ? "Saving details..." : isEdit ? "Update Asset" : "Register Asset"}
        </Button>
      </div>
    </form>
  );
};

export default AssetForm;
