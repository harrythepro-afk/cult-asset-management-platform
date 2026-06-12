"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { ApprovalCard } from "@/components/bookings/approval-card";
import { EmptyState } from "@/components/shared/empty-state";
import { CardGridSkeleton } from "@/components/shared/loading";
import { api } from "@/lib/api";
import { AssetBooking } from "@/types";
import { useAuth } from "@/contexts/auth-context";
import { CheckSquare, HelpCircle, ShieldAlert } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";

export default function BookingsApprovalsPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { hasPermission } = useAuth();

  const [bookings, setBookings] = useState<AssetBooking[]>([]);
  const [loading, setLoading] = useState(true);

  const isAuthorized = hasPermission("bookings", "approve");

  useEffect(() => {
    if (!loading && !isAuthorized) {
      toast({ title: "Access Denied", description: "You are not authorized to view pending approvals.", variant: "destructive" });
      router.replace("/dashboard");
      return;
    }
    fetchPendingBookings();
  }, [isAuthorized]);

  const fetchPendingBookings = async () => {
    setLoading(true);
    try {
      const res = await api.get("/bookings?status=PENDING&limit=50");
      setBookings(res.data.data);
    } catch (err: any) {
      console.error(err);
      toast({
        title: "Error loading pending approvals",
        description: "Failed to connect to bookings database.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id: string) => {
    try {
      await api.post(`/bookings/${id}/approve`);
      toast({ title: "Booking approved successfully", variant: "success" });
      fetchPendingBookings();
    } catch (err: any) {
      toast({
        title: err.response?.data?.message || "Failed to approve booking request",
        variant: "destructive",
      });
    }
  };

  const handleReject = async (id: string, notes: string) => {
    try {
      await api.post(`/bookings/${id}/reject`, { rejectionNotes: notes });
      toast({ title: "Booking request rejected", variant: "success" });
      fetchPendingBookings();
    } catch (err: any) {
      toast({
        title: err.response?.data?.message || "Failed to reject booking request",
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader title="Pending Reservations" description="Loading requests awaiting manager sign-off..." />
        <CardGridSkeleton count={6} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pending Reservation Approvals"
        description="Review, approve, or reject pending asset reservations requested by team members."
      />

      {bookings.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title="All Caught Up!"
          description="There are currently no pending reservation requests awaiting your review."
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {bookings.map((booking) => (
            <ApprovalCard
              key={booking.id}
              booking={booking}
              onApprove={handleApprove}
              onReject={handleReject}
            />
          ))}
        </div>
      )}
    </div>
  );
}
