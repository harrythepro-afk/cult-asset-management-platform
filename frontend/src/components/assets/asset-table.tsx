"use client";

import React from "react";
import Link from "next/link";
import { Asset } from "@/types";
import { useAuth } from "@/contexts/auth-context";
import { DataTable, Column } from "@/components/shared/data-table";
import { StatusBadge } from "@/components/shared/status-badge";
import { formatCurrency } from "@/lib/utils";
import { Eye, Edit2, Trash2, CalendarCheck, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

interface AssetTableProps {
  assets: Asset[];
  isLoading: boolean;
  onDelete: (id: string) => void;
  // Sorting & Pagination pass-throughs
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  sortKey: string;
  sortOrder: "asc" | "desc";
  onSortChange: (key: string, order: "asc" | "desc") => void;
  limit: number;
  onLimitChange: (limit: number) => void;
}

export const AssetTable: React.FC<AssetTableProps> = ({
  assets,
  isLoading,
  onDelete,
  currentPage,
  totalPages,
  onPageChange,
  sortKey,
  sortOrder,
  onSortChange,
  limit,
  onLimitChange,
}) => {
  const { user, hasPermission } = useAuth();

  const canEdit = hasPermission("assets", "update");
  const canDelete = hasPermission("assets", "delete");
  const canBook = hasPermission("bookings", "create");

  const columns: Column<Asset>[] = [
    {
      header: "Asset Info",
      accessorKey: "name",
      sortable: true,
      cell: (row) => (
        <div className="flex items-center space-x-3">
          <div className="h-10 w-10 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-500 overflow-hidden shrink-0">
            {row.imageUrl ? (
              <img
                src={row.imageUrl.startsWith("http") ? row.imageUrl : `${process.env.NEXT_PUBLIC_API_URL?.replace("/api", "")}${row.imageUrl}`}
                alt={row.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <ImageIcon className="h-5 w-5" />
            )}
          </div>
          <div>
            <div className="font-semibold text-slate-200">{row.name}</div>
            <div className="text-xs text-slate-500 font-medium">Tag: {row.assetTag}</div>
          </div>
        </div>
      ),
    },
    {
      header: "Category",
      accessorKey: "category.name",
      cell: (row) => <span className="text-xs text-slate-350">{row.category?.name || "-"}</span>,
    },
    {
      header: "Location",
      accessorKey: "location.name",
      cell: (row) => <span className="text-xs text-slate-350">{row.location?.name || "Unassigned"}</span>,
    },
    {
      header: "Cost",
      accessorKey: "purchaseCost",
      sortable: true,
      cell: (row) => <span className="text-xs font-semibold text-slate-200">{formatCurrency(row.purchaseCost)}</span>,
    },
    {
      header: "Status",
      accessorKey: "status",
      sortable: true,
      cell: (row) => <StatusBadge status={row.status} type="assetStatus" />,
    },
    {
      header: "Condition",
      accessorKey: "condition",
      sortable: true,
      cell: (row) => <StatusBadge status={row.condition} type="assetCondition" />,
    },
    {
      header: "Actions",
      cell: (row) => (
        <div className="flex items-center space-x-2">
          <Button variant="ghost" size="icon" asChild className="h-8 w-8 hover:bg-slate-900 text-slate-400 hover:text-white">
            <Link href={`/assets/${row.id}`} title="View Details">
              <Eye className="h-4 w-4" />
            </Link>
          </Button>

          {canEdit && (
            <Button variant="ghost" size="icon" asChild className="h-8 w-8 hover:bg-slate-900 text-slate-400 hover:text-white">
              <Link href={`/assets/${row.id}/edit`} title="Edit Asset">
                <Edit2 className="h-4 w-4" />
              </Link>
            </Button>
          )}

          {canBook && row.status === "AVAILABLE" && (
            <Button variant="ghost" size="icon" asChild className="h-8 w-8 hover:bg-blue-950/30 text-blue-400 hover:text-blue-300">
              <Link href={`/bookings/new?assetId=${row.id}`} title="Request Booking">
                <CalendarCheck className="h-4 w-4" />
              </Link>
            </Button>
          )}

          {canDelete && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onDelete(row.id)}
              className="h-8 w-8 hover:bg-rose-950/20 text-rose-500 hover:text-rose-400"
              title="Delete Asset"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <DataTable
      data={assets}
      columns={columns}
      isLoading={isLoading}
      currentPage={currentPage}
      totalPages={totalPages}
      onPageChange={onPageChange}
      sortKey={sortKey}
      sortOrder={sortOrder}
      onSortChange={onSortChange}
      limit={limit}
      onLimitChange={onLimitChange}
    />
  );
};

export default AssetTable;
