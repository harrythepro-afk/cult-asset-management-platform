"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { ASSET_CONDITION_OPTIONS } from "@/lib/constants";
import { useToast } from "@/components/ui/use-toast";
import { api } from "@/lib/api";

interface ReturnFormProps {
  issueId: string;
  onSuccess: () => void;
  onCancel: () => void;
}

export const ReturnForm: React.FC<ReturnFormProps> = ({
  issueId,
  onSuccess,
  onCancel,
}) => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    conditionAtReturn: "GOOD",
    notes: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setFormData((prev) => ({ ...prev, notes: e.target.value }));
  };

  const handleSelectChange = (value: string) => {
    setFormData((prev) => ({ ...prev, conditionAtReturn: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await api.post(`/issues/${issueId}/return`, {
        conditionAtReturn: formData.conditionAtReturn,
        notes: formData.notes,
      });

      toast({ title: "Asset checked in / returned successfully", variant: "success" });
      onSuccess();
    } catch (err: any) {
      toast({
        title: err.response?.data?.message || "Failed to process asset return",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="conditionAtReturn">Condition at Return *</Label>
        <Select
          value={formData.conditionAtReturn}
          onValueChange={handleSelectChange}
        >
          <SelectTrigger className="bg-slate-900 border-slate-800 text-slate-200">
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

      <div className="space-y-1.5">
        <Label htmlFor="returnNotes">Return / Receipt Notes</Label>
        <Textarea
          id="returnNotes"
          name="returnNotes"
          placeholder="State any wear and tear, updates, or damages identified during return inspect..."
          value={formData.notes}
          onChange={handleChange}
          rows={3}
          className="bg-slate-900 border-slate-800 text-slate-100"
        />
      </div>

      <div className="flex justify-end space-x-3 pt-3 border-t border-slate-900">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={loading}
          className="border-slate-800 text-slate-350 hover:bg-slate-900 hover:text-white h-9 text-xs"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={loading}
          className="bg-blue-600 hover:bg-blue-550 text-white font-medium h-9 text-xs shadow-glass-glow"
        >
          {loading ? "Registering return..." : "Check In Equipment"}
        </Button>
      </div>
    </form>
  );
};

export default ReturnForm;
