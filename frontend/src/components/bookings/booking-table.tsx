"use client";

import React from "react";
import Link from "next/link";
import { AssetBooking } from "@/types";
import { useAuth } from "@/contexts/auth-context";
import { DataTable, Column } from "@/components/shared/data-table";
import { StatusBadge } from "@/components/shared/status-badge";
import { formatDate } from "@/lib/utils";
import { Eye, Check, X, CalendarX } from "lucide-react";
import { Button } from "@/components/ui/button";

interface BookingTableProps {
  bookings: AssetBooking[];
  isLoading: boolean;
  onCancel: (id: string) => void;
  onApprove?: (id: string) => void;
  onReject?: (id: string, note: string) => void;
  // Pagination & Sorting
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  sortKey: string;
  sortOrder: "asc" | "desc";
  onSortChange: (key: string, order: "asc" | "desc") => void;
  limit: number;
  onLimitChange: (limit: number) => void;
}

export const BookingTable: React.FC<BookingTableProps> = ({
  bookings,
  isLoading,
  onCancel,
  onApprove,
  onReject,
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

  const canApprove = hasPermission("bookings", "approve");

  const columns: Column<AssetBooking>[] = [
    {
      header: "Asset",
      accessorKey: "asset.name",
      cell: (row) => (
        <div>
          <Link href={`/assets/${row.asset?.id}`} className="font-semibold text-slate-200 hover:text-blue-400 hover:underline transition-colors block">
            {row.asset?.name || "Deleted Asset"}
          </Link>
          <span className="text-[10px] text-slate-500 font-medium">Tag: {row.asset?.assetTag}</span>
        </div>
      ),
    },
    {
      header: "Requested By",
      accessorKey: "requester.email",
      cell: (row) => (
        <div>
          <span className="font-medium text-slate-300 block">
            {row.requester?.firstName} {row.requester?.lastName}
          </span>
          <span className="text-[10px] text-slate-500">{row.requester?.email}</span>
        </div>
      ),
    },
    {
      header: "Schedule",
      accessorKey: "startDate",
      sortable: true,
      cell: (row) => (
        <div className="text-xs text-slate-400 leading-normal">
          <div>From: <span className="text-slate-300 font-medium">{formatDate(row.startDate)}</span></div>
          <div>To: <span className="text-slate-300 font-medium">{formatDate(row.endDate)}</span></div>
        </div>
      ),
    },
    {
      header: "Purpose",
      accessorKey: "purpose",
      cell: (row) => <span className="text-xs text-slate-350 line-clamp-1">{row.purpose}</span>,
    },
    {
      header: "Status",
      accessorKey: "status",
      sortable: true,
      cell: (row) => <StatusBadge status={row.status} type="booking" />,
    },
    {
      header: "Requested At",
      accessorKey: "createdAt",
      sortable: true,
      cell: (row) => <span className="text-[11px] text-slate-500">{formatDate(row.createdAt, "MMM dd, yyyy h:mm a")}</span>,
    },
    {
      header: "Actions",
      cell: (row) => {
        const isRequester = user?.id === row.requesterId;
        const isPending = row.status === "PENDING";

        return (
          <div className="flex items-center space-x-2">
            <Button variant="ghost" size="icon" asChild className="h-8 w-8 hover:bg-slate-900 text-slate-400 hover:text-white">
              <Link href={`/bookings/${row.id}`} title="View Booking">
                <Eye className="h-4 w-4" />
              </Link>
            </Button>

            {isPending && isRequester && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onCancel(row.id)}
                className="h-8 w-8 hover:bg-slate-900 text-rose-500 hover:text-rose-450"
                title="Cancel Booking Request"
              >
                <CalendarX className="h-4 w-4" />
              </Button>
            )}

            {isPending && canApprove && onApprove && (
              <div className="flex items-center space-x-1">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => onApprove(row.id)}
                  className="h-8 w-8 hover:bg-emerald-950/20 text-emerald-450 hover:text-emerald-450"
                  title="Approve Booking"
                >
                  <Check className="h-4 w-4" />
                </Button>
                
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => {
                    const note = prompt("Please provide a rejection note:");
                    if (note !== null && onReject) onReject(row.id, note);
                  }}
                  className="h-8 w-8 hover:bg-rose-950/20 text-rose-500 hover:text-rose-400"
                  title="Reject Booking"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <DataTable
      data={bookings}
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

export default BookingTable;
