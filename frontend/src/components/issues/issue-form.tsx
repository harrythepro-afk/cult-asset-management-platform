"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Asset, User } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ASSET_CONDITION_OPTIONS } from "@/lib/constants";
import { useToast } from "@/components/ui/use-toast";
import { api } from "@/lib/api";

interface IssueFormProps {
  assets: Asset[];
  users: User[];
  selectedAssetId?: string;
}

export const IssueForm: React.FC<IssueFormProps> = ({
  assets,
  users,
  selectedAssetId,
}) => {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    assetId: selectedAssetId || "",
    issuedToId: "",
    expectedReturn: "",
    conditionAtIssue: "GOOD",
    notes: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.assetId) {
      toast({ title: "Please select an asset to issue", variant: "destructive" });
      return;
    }
    if (!formData.issuedToId) {
      toast({ title: "Please select an employee", variant: "destructive" });
      return;
    }
    if (!formData.expectedReturn) {
      toast({ title: "Expected Return Date is required", variant: "destructive" });
      return;
    }
    if (new Date(formData.expectedReturn) <= new Date()) {
      toast({ title: "Expected Return Date must be in the future", variant: "destructive" });
      return;
    }

    setLoading(true);
    try {
      await api.post("/issues", {
        assetId: formData.assetId,
        issuedToId: formData.issuedToId,
        expectedReturn: new Date(formData.expectedReturn).toISOString(),
        conditionAtIssue: formData.conditionAtIssue,
        notes: formData.notes,
      });

      toast({ title: "Asset checked out successfully", variant: "success" });
      router.push("/issues");
      router.refresh();
    } catch (err: any) {
      toast({
        title: err.response?.data?.message || "Failed to checkout asset",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 max-w-xl mx-auto border border-slate-800 bg-slate-950/20 backdrop-blur-md rounded-xl p-6 shadow-glass">
      <div className="space-y-1.5">
        <Label htmlFor="assetId">Asset to Issue *</Label>
        <Select
          value={formData.assetId}
          onValueChange={(val) => handleSelectChange("assetId", val)}
          disabled={!!selectedAssetId}
        >
          <SelectTrigger className="bg-slate-900/40 border-slate-800 text-slate-200">
            <SelectValue placeholder="Choose asset..." />
          </SelectTrigger>
          <SelectContent className="bg-slate-950 border border-slate-800 text-slate-200 max-h-52">
            {assets
              .filter((a) => a.status === "AVAILABLE" || a.status === "BOOKED" || a.id === selectedAssetId)
              .map((a) => (
                <SelectItem key={a.id} value={a.id}>
                  {a.name} ({a.assetTag})
                </SelectItem>
              ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="issuedToId">Issue To Employee *</Label>
        <Select
          value={formData.issuedToId}
          onValueChange={(val) => handleSelectChange("issuedToId", val)}
        >
          <SelectTrigger className="bg-slate-900/40 border-slate-800 text-slate-200">
            <SelectValue placeholder="Choose employee..." />
          </SelectTrigger>
          <SelectContent className="bg-slate-950 border border-slate-800 text-slate-200 max-h-52">
            {users.map((u) => (
              <SelectItem key={u.id} value={u.id}>
                {u.firstName} {u.lastName} ({u.email})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="expectedReturn">Expected Return Date *</Label>
          <Input
            id="expectedReturn"
            name="expectedReturn"
            type="date"
            min={new Date().toISOString().split("T")[0]}
            value={formData.expectedReturn}
            onChange={handleChange}
            className="bg-slate-900/40 border-slate-800 text-slate-100"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="conditionAtIssue">Condition *</Label>
          <Select
            value={formData.conditionAtIssue}
            onValueChange={(val) => handleSelectChange("conditionAtIssue", val)}
          >
            <SelectTrigger className="bg-slate-900/40 border-slate-800 text-slate-200">
              <SelectValue placeholder="Select condition" />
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

      <div className="space-y-1.5">
        <Label htmlFor="notes">Checkout Notes</Label>
        <Textarea
          id="notes"
          name="notes"
          placeholder="Add specifications handed out, charger status, accessories included..."
          value={formData.notes}
          onChange={handleChange}
          rows={3}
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
          {loading ? "Completing Checkout..." : "Issue Asset"}
        </Button>
      </div>
    </form>
  );
};

export default IssueForm;
