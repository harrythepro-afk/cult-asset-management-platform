"use client";

import React from "react";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { 
  ASSET_STATUS_OPTIONS, 
  ASSET_CONDITION_OPTIONS 
} from "@/lib/constants";
import { Category, Location } from "@/types";
import { Search, X, SlidersHorizontal } from "lucide-react";

interface AssetFiltersProps {
  categories: Category[];
  locations: Location[];
  filters: {
    search: string;
    categoryId: string;
    locationId: string;
    status: string;
    condition: string;
  };
  onFilterChange: (key: string, value: string) => void;
  onClearFilters: () => void;
}

export const AssetFilters: React.FC<AssetFiltersProps> = ({
  categories,
  locations,
  filters,
  onFilterChange,
  onClearFilters,
}) => {
  const hasActiveFilters = 
    filters.search || 
    filters.categoryId !== "all" || 
    filters.locationId !== "all" || 
    filters.status !== "all" || 
    filters.condition !== "all";

  return (
    <div className="border border-slate-800 rounded-xl bg-slate-950/20 backdrop-blur-sm p-4 space-y-4 shadow-glass">
      <div className="flex items-center space-x-2 text-xs text-slate-400 font-medium">
        <SlidersHorizontal className="h-3.5 w-3.5 text-blue-400" />
        <span>FILTER & SEARCH OPTIONS</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <Input
            placeholder="Search tag, tag no, model..."
            value={filters.search}
            onChange={(e) => onFilterChange("search", e.target.value)}
            className="pl-9 bg-slate-900/40 border-slate-800 focus:border-blue-500 h-9 text-xs"
          />
        </div>

        {/* Status */}
        <div>
          <Select
            value={filters.status}
            onValueChange={(val) => onFilterChange("status", val)}
          >
            <SelectTrigger className="bg-slate-900/40 border-slate-800 text-xs text-slate-300 h-9">
              <SelectValue placeholder="Filter by Status" />
            </SelectTrigger>
            <SelectContent className="bg-slate-950 border border-slate-800">
              <SelectItem value="all">All Statuses</SelectItem>
              {ASSET_STATUS_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Condition */}
        <div>
          <Select
            value={filters.condition}
            onValueChange={(val) => onFilterChange("condition", val)}
          >
            <SelectTrigger className="bg-slate-900/40 border-slate-800 text-xs text-slate-300 h-9">
              <SelectValue placeholder="Filter by Condition" />
            </SelectTrigger>
            <SelectContent className="bg-slate-950 border border-slate-800">
              <SelectItem value="all">All Conditions</SelectItem>
              {ASSET_CONDITION_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Category */}
        <div>
          <Select
            value={filters.categoryId}
            onValueChange={(val) => onFilterChange("categoryId", val)}
          >
            <SelectTrigger className="bg-slate-900/40 border-slate-800 text-xs text-slate-300 h-9">
              <SelectValue placeholder="Filter by Category" />
            </SelectTrigger>
            <SelectContent className="bg-slate-950 border border-slate-800">
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map((cat) => (
                <SelectItem key={cat.id} value={cat.id}>
                  {cat.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Location */}
        <div>
          <Select
            value={filters.locationId}
            onValueChange={(val) => onFilterChange("locationId", val)}
          >
            <SelectTrigger className="bg-slate-900/40 border-slate-800 text-xs text-slate-300 h-9">
              <SelectValue placeholder="Filter by Location" />
            </SelectTrigger>
            <SelectContent className="bg-slate-950 border border-slate-800">
              <SelectItem value="all">All Locations</SelectItem>
              {locations.map((loc) => (
                <SelectItem key={loc.id} value={loc.id}>
                  {loc.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {hasActiveFilters && (
        <div className="flex justify-end pt-2 border-t border-slate-900">
          <Button
            variant="ghost"
            size="sm"
            onClick={onClearFilters}
            className="text-xs text-slate-400 hover:text-white hover:bg-slate-900 h-8 font-medium"
          >
            <X className="h-3.5 w-3.5 mr-1" />
            Clear active filters
          </Button>
        </div>
      )}
    </div>
  );
};

export default AssetFilters;
