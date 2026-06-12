"use client";

import React from "react";
import Link from "next/link";
import { AssetIssue } from "@/types";
import { useAuth } from "@/contexts/auth-context";
import { DataTable, Column } from "@/components/shared/data-table";
import { StatusBadge } from "@/components/shared/status-badge";
import { formatDate } from "@/lib/utils";
import { Eye, CornerDownLeft, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface IssueTableProps {
  issues: AssetIssue[];
  isLoading: boolean;
  onReturnClick?: (issueId: string) => void;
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

export const IssueTable: React.FC<IssueTableProps> = ({
  issues,
  isLoading,
  onReturnClick,
  currentPage,
  totalPages,
  onPageChange,
  sortKey,
  sortOrder,
  onSortChange,
  limit,
  onLimitChange,
}) => {
  const { hasPermission } = useAuth();
  const canReturn = hasPermission("issues", "update"); // return is updating the checkout record

  const columns: Column<AssetIssue>[] = [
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
      header: "Issued To",
      accessorKey: "issuedTo.email",
      cell: (row) => (
        <div>
          <span className="font-medium text-slate-350 block">
            {row.issuedTo?.firstName} {row.issuedTo?.lastName}
          </span>
          <span className="text-[10px] text-slate-500">{row.issuedTo?.email}</span>
        </div>
      ),
    },
    {
      header: "Checkout Date",
      accessorKey: "issueDate",
      sortable: true,
      cell: (row) => <span className="text-xs text-slate-400">{formatDate(row.issueDate)}</span>,
    },
    {
      header: "Expected Return",
      accessorKey: "expectedReturn",
      sortable: true,
      cell: (row) => {
        const isOverdue = row.status === "OVERDUE" || (row.status === "ISSUED" && new Date(row.expectedReturn) < new Date());
        return (
          <div className="flex items-center space-x-1 text-xs">
            <span className={isOverdue ? "text-rose-450 font-semibold" : "text-slate-400"}>
              {formatDate(row.expectedReturn)}
            </span>
            {isOverdue && <AlertTriangle className="h-3.5 w-3.5 text-rose-500 shrink-0" title="Overdue Return" />}
          </div>
        );
      },
    },
    {
      header: "Condition At Issue",
      accessorKey: "conditionAtIssue",
      cell: (row) => <StatusBadge status={row.conditionAtIssue} type="assetCondition" />,
    },
    {
      header: "Status",
      accessorKey: "status",
      sortable: true,
      cell: (row) => <StatusBadge status={row.status} type="issue" />,
    },
    {
      header: "Returned Date",
      cell: (row) => (
        <span className="text-xs text-slate-400">
          {row.returnRecord ? formatDate(row.returnRecord.returnDate) : "-"}
        </span>
      ),
    },
    {
      header: "Actions",
      cell: (row) => {
        const isIssued = row.status === "ISSUED" || row.status === "OVERDUE";

        return (
          <div className="flex items-center space-x-2">
            <Button variant="ghost" size="icon" asChild className="h-8 w-8 hover:bg-slate-900 text-slate-400 hover:text-white">
              <Link href={`/issues/${row.id}`} title="View Checkout Details">
                <Eye className="h-4 w-4" />
              </Link>
            </Button>

            {isIssued && canReturn && onReturnClick && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onReturnClick(row.id)}
                className="h-8 w-8 hover:bg-blue-950/30 text-blue-400 hover:text-blue-300"
                title="Return/Check-in Asset"
              >
                <CornerDownLeft className="h-4 w-4" />
              </Button>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <DataTable
      data={issues}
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

export default IssueTable;
