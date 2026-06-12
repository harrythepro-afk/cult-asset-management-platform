"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/shared/page-header";
import { BookingTable } from "@/components/bookings/booking-table";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { AssetBooking } from "@/types";
import { useAuth } from "@/contexts/auth-context";
import { Plus, CheckSquare } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";

export default function BookingsPage() {
  const { hasPermission } = useAuth();
  const { toast } = useToast();

  const [bookings, setBookings] = useState<AssetBooking[]>([]);
  const [loading, setLoading] = useState(true);

  // Pagination & Sorting State
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [limit, setLimit] = useState(10);
  const [sortKey, setSortKey] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [searchValue, setSearchValue] = useState("");

  const canApprove = hasPermission("bookings", "approve");

  useEffect(() => {
    fetchBookings();
  }, [currentPage, limit, sortKey, sortOrder, searchValue]);

  const fetchBookings = async () => {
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

      const res = await api.get(`/bookings?${queryParams.toString()}`);
      setBookings(res.data.data);

      const meta = res.data.meta;
      if (meta) {
        setTotalPages(meta.totalPages);
      } else {
        setTotalPages(Math.ceil(res.data.data.length / limit) || 1);
      }
    } catch (err: any) {
      console.error(err);
      toast({
        title: "Error loading bookings",
        description: "Failed to connect to backend booking database.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = async (id: string) => {
    if (!window.confirm("Are you sure you want to cancel this booking request?")) return;
    try {
      await api.post(`/bookings/${id}/cancel`);
      toast({ title: "Booking request cancelled successfully", variant: "success" });
      fetchBookings();
    } catch (err: any) {
      toast({
        title: err.response?.data?.message || "Failed to cancel booking request",
        variant: "destructive",
      });
    }
  };

  const handleApproveBooking = async (id: string) => {
    try {
      await api.post(`/bookings/${id}/approve`);
      toast({ title: "Booking approved successfully", variant: "success" });
      fetchBookings();
    } catch (err: any) {
      toast({
        title: err.response?.data?.message || "Failed to approve booking request",
        variant: "destructive",
      });
    }
  };

  const handleRejectBooking = async (id: string, notes: string) => {
    try {
      await api.post(`/bookings/${id}/reject`, { rejectionNotes: notes });
      toast({ title: "Booking request rejected", variant: "success" });
      fetchBookings();
    } catch (err: any) {
      toast({
        title: err.response?.data?.message || "Failed to reject booking request",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Asset Bookings"
        description="Monitor, approve, and track employee equipment reservations"
      >
        {canApprove && (
          <Button asChild variant="outline" size="sm" className="border-slate-800 text-slate-300 hover:bg-slate-900">
            <Link href="/bookings/approvals">
              <CheckSquare className="h-4 w-4 mr-1.5 text-blue-400" /> Pending Approvals
            </Link>
          </Button>
        )}
        <Button asChild size="sm" className="shadow-glass-glow">
          <Link href="/bookings/new">
            <Plus className="h-4 w-4 mr-1.5" /> Book Equipment
          </Link>
        </Button>
      </PageHeader>

      <BookingTable
        bookings={bookings}
        isLoading={loading}
        onCancel={handleCancelBooking}
        onApprove={handleApproveBooking}
        onReject={handleRejectBooking}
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
    </div>
  );
}
