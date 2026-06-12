"use client";

import React from "react";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { 
  ChevronLeft, 
  ChevronRight, 
  ArrowUpDown, 
  ArrowUp, 
  ArrowDown, 
  Search 
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface Column<T> {
  header: React.ReactNode;
  accessorKey?: keyof T | string;
  cell?: (row: T) => React.ReactNode;
  sortable?: boolean;
}

interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  searchPlaceholder?: string;
  searchKey?: string;
  searchValue?: string;
  onSearchChange?: (val: string) => void;
  // Sorting
  sortKey?: string;
  sortOrder?: "asc" | "desc";
  onSortChange?: (key: string, order: "asc" | "desc") => void;
  // Pagination
  currentPage?: number;
  totalPages?: number;
  onPageChange?: (page: number) => void;
  // Limits
  limit?: number;
  onLimitChange?: (limit: number) => void;
  // Loading
  isLoading?: boolean;
}

export function DataTable<T>({
  data,
  columns,
  searchPlaceholder = "Search...",
  searchValue = "",
  onSearchChange,
  sortKey,
  sortOrder,
  onSortChange,
  currentPage = 1,
  totalPages = 1,
  onPageChange,
  limit = 10,
  onLimitChange,
  isLoading = false,
}: DataTableProps<T>) {
  
  const handleSort = (key: string) => {
    if (!onSortChange) return;
    if (sortKey === key) {
      onSortChange(key, sortOrder === "asc" ? "desc" : "asc");
    } else {
      onSortChange(key, "asc");
    }
  };

  return (
    <div className="space-y-4">
      {/* Search and Limit controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {onSearchChange && (
          <div className="relative max-w-sm w-full">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <Input
              placeholder={searchPlaceholder}
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pl-9 bg-slate-900/20 border-slate-800 focus:border-blue-500 h-9 text-sm"
            />
          </div>
        )}
        
        {onLimitChange && (
          <div className="flex items-center space-x-2 text-xs text-slate-400 self-end md:self-auto">
            <span>Show</span>
            <Select
              value={limit.toString()}
              onValueChange={(val) => onLimitChange(parseInt(val))}
            >
              <SelectTrigger className="w-16 h-8 border-slate-800 bg-slate-900/40 text-slate-300">
                <SelectValue placeholder={limit.toString()} />
              </SelectTrigger>
              <SelectContent className="bg-slate-950 border border-slate-800">
                <SelectItem value="5">5</SelectItem>
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="25">25</SelectItem>
                <SelectItem value="50">50</SelectItem>
              </SelectContent>
            </Select>
            <span>entries</span>
          </div>
        )}
      </div>

      {/* Table Container */}
      <div className="border border-slate-800 rounded-lg bg-slate-950/20 backdrop-blur-sm overflow-hidden shadow-glass">
        <Table>
          <TableHeader>
            <TableRow>
              {columns.map((col, idx) => {
                const isSortable = col.sortable && col.accessorKey && onSortChange;
                const columnKey = col.accessorKey as string;
                const isCurrentlySorted = sortKey === columnKey;

                return (
                  <TableHead 
                    key={idx}
                    className={cn(
                      "font-semibold text-slate-400 py-3",
                      isSortable && "cursor-pointer select-none hover:bg-slate-900/60 hover:text-white"
                    )}
                    onClick={() => isSortable && handleSort(columnKey)}
                  >
                    <div className="flex items-center space-x-1">
                      <span>{col.header}</span>
                      {isSortable && (
                        <span>
                          {isCurrentlySorted ? (
                            sortOrder === "asc" ? (
                              <ArrowUp className="h-3 w-3 text-blue-500" />
                            ) : (
                              <ArrowDown className="h-3 w-3 text-blue-500" />
                            )
                          ) : (
                            <ArrowUpDown className="h-3 w-3 text-slate-600" />
                          )}
                        </span>
                      )}
                    </div>
                  </TableHead>
                );
              })}
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={columns.length} className="text-center py-8">
                  <div className="flex justify-center items-center space-x-2 text-slate-400">
                    <div className="h-4 w-4 animate-spin rounded-full border border-blue-500 border-t-transparent" />
                    <span>Loading details...</span>
                  </div>
                </TableCell>
              </TableRow>
            ) : data.length === 0 ? (
              <TableRow>
                <TableCell colSpan={columns.length} className="text-center py-8 text-slate-500">
                  No records found.
                </TableCell>
              </TableRow>
            ) : (
              data.map((row, rowIdx) => (
                <TableRow key={rowIdx}>
                  {columns.map((col, colIdx) => {
                    const content = col.cell 
                      ? col.cell(row)
                      : col.accessorKey 
                        ? (row[col.accessorKey as keyof T] as unknown as React.ReactNode)
                        : null;

                    return (
                      <TableCell key={colIdx} className="py-3.5 border-b border-slate-900/30">
                        {content ?? <span className="text-slate-500">-</span>}
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination Controls */}
      {onPageChange && totalPages > 1 && (
        <div className="flex items-center justify-between pt-2">
          <div className="text-xs text-slate-400">
            Page <span className="font-semibold text-slate-200">{currentPage}</span> of{" "}
            <span className="font-semibold text-slate-200">{totalPages}</span>
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage <= 1 || isLoading}
              onClick={() => onPageChange(currentPage - 1)}
              className="h-8 border-slate-800 text-slate-300 hover:bg-slate-900 hover:text-white"
            >
              <ChevronLeft className="h-4 w-4 mr-1" />
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage >= totalPages || isLoading}
              onClick={() => onPageChange(currentPage + 1)}
              className="h-8 border-slate-800 text-slate-300 hover:bg-slate-900 hover:text-white"
            >
              Next
              <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

export default DataTable;
