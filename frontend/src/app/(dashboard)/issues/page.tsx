"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/shared/page-header";
import { IssueTable } from "@/components/issues/issue-table";
import { ReturnForm } from "@/components/issues/return-form";
import { Button } from "@/components/ui/button";
import { 
  Sheet, 
  SheetContent, 
  SheetHeader, 
  SheetTitle, 
  SheetDescription 
} from "@/components/ui/sheet";
import { api } from "@/lib/api";
import { AssetIssue } from "@/types";
import { useAuth } from "@/contexts/auth-context";
import { Plus, CheckSquare } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";

export default function IssuesPage() {
  const { hasPermission } = useAuth();
  const { toast } = useToast();

  const [issues, setIssues] = useState<AssetIssue[]>([]);
  const [loading, setLoading] = useState(true);

  // Pagination & Sorting State
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [limit, setLimit] = useState(10);
  const [sortKey, setSortKey] = useState("issueDate");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [searchValue, setSearchValue] = useState("");

  // Return dialog control
  const [returnIssueId, setReturnIssueId] = useState<string | null>(null);
  const [isReturnOpen, setIsReturnOpen] = useState(false);

  const canCreate = hasPermission("issues", "create");

  useEffect(() => {
    fetchIssues();
  }, [currentPage, limit, sortKey, sortOrder, searchValue]);

  const fetchIssues = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams({
        page: currentPage.toString(),
        limit: limit.toString(),
        sortBy: sortKey,
        sortOrder: sortOrder,
      });

      if (searchValue) {
        queryParams.append("search", searchValue);
      }

      const res = await api.get(`/issues?${queryParams.toString()}`);
      setIssues(res.data.data);

      const meta = res.data.meta;
      if (meta) {
        setTotalPages(meta.totalPages);
      } else {
        setTotalPages(Math.ceil(res.data.data.length / limit) || 1);
      }
    } catch (err: any) {
      console.error(err);
      toast({
        title: "Error loading checkouts",
        description: "Failed to connect to checkout/issues database.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleReturnClick = (issueId: string) => {
    setReturnIssueId(issueId);
    setIsReturnOpen(true);
  };

  const handleReturnSuccess = () => {
    setIsReturnOpen(false);
    setReturnIssueId(null);
    fetchIssues();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Asset Checkouts & Returns"
        description="Oversee currently checked out equipment, overdue notices, and check-in return logs."
      >
        {canCreate && (
          <Button asChild size="sm" className="shadow-glass-glow">
            <Link href="/bookings/new">
              <Plus className="h-4 w-4 mr-1.5" /> New Checkout
            </Link>
          </Button>
        )}
      </PageHeader>

      <IssueTable
        issues={issues}
        isLoading={loading}
        onReturnClick={handleReturnClick}
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
        sortKey={sortKey}
        sortOrder={sortOrder}
        onSortChange={(key, order) => {
          setSortKey(key);
          setSortOrder(order);
        }}
        limit={limit}
        onLimitChange={setLimit}
      />

      {/* Return Sheet Slide-over Form */}
      <Sheet open={isReturnOpen} onOpenChange={setIsReturnOpen}>
        <SheetContent className="bg-slate-950 border-l border-slate-900 text-slate-200">
          <SheetHeader className="pb-4 border-b border-slate-900">
            <SheetTitle className="text-white">Check In Asset</SheetTitle>
            <SheetDescription>
              Complete checkout cycle by registering returned equipment conditions.
            </SheetDescription>
          </SheetHeader>
          <div className="pt-6">
            {returnIssueId && (
              <ReturnForm
                issueId={returnIssueId}
                onSuccess={handleReturnSuccess}
                onCancel={() => setIsReturnOpen(false)}
              />
            )}
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
