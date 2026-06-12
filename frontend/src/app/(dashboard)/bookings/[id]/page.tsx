"use client";

import React, { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/shared/status-badge";
import { formatDate } from "@/lib/utils";
import { api } from "@/lib/api";
import { useAuth } from "@/contexts/auth-context";
import { AssetBooking } from "@/types";
import { useToast } from "@/components/ui/use-toast";
import { 
  ChevronLeft, 
  Calendar, 
  User, 
  Laptop, 
  FileText, 
  Check, 
  X, 
  Trash2,
  AlertTriangle
} from "lucide-react";

interface BookingDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function BookingDetailPage({ params }: BookingDetailPageProps) {
  const resolvedParams = use(params);
  const { id } = resolvedParams;
  const router = useRouter();
  const { toast } = useToast();
  const { user, hasPermission } = useAuth();

  const [booking, setBooking] = useState<AssetBooking | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const canApprove = hasPermission("bookings", "approve");

  useEffect(() => {
    fetchBookingDetail();
  }, [id]);

  const fetchBookingDetail = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/bookings/${id}`);
      setBooking(res.data.data);
    } catch (err: any) {
      console.error(err);
      toast({
        title: "Error loading booking",
        description: err.response?.data?.message || "Failed to load booking details.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!window.confirm("Are you sure you want to cancel this booking request?")) return;
    setActionLoading(true);
    try {
      await api.post(`/bookings/${id}/cancel`);
      toast({ title: "Booking request cancelled successfully", variant: "success" });
      fetchBookingDetail();
    } catch (err: any) {
      toast({ title: err.response?.data?.message || "Failed to cancel booking request", variant: "destructive" });
    } finally {
      setActionLoading(false);
    }
  };

  const handleApprove = async () => {
    setActionLoading(true);
    try {
      await api.post(`/bookings/${id}/approve`);
      toast({ title: "Booking request approved", variant: "success" });
      fetchBookingDetail();
    } catch (err: any) {
      toast({ title: err.response?.data?.message || "Failed to approve booking request", variant: "destructive" });
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async () => {
    const note = prompt("Please provide a brief reason for rejection:");
    if (note === null) return;
    
    setActionLoading(true);
    try {
      await api.post(`/bookings/${id}/reject`, { rejectionNotes: note });
      toast({ title: "Booking request rejected", variant: "success" });
      fetchBookingDetail();
    } catch (err: any) {
      toast({ title: err.response?.data?.message || "Failed to reject booking request", variant: "destructive" });
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader title="Booking Details" description="Loading booking request..." />
        <div className="max-w-3xl h-96 rounded-xl bg-slate-900/40 animate-pulse border border-slate-800" />
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="py-12 text-center text-slate-500">
        <p className="text-sm font-semibold">Booking request not found</p>
      </div>
    );
  }

  const isRequester = user?.id === booking.requesterId;
  const isPending = booking.status === "PENDING";

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <Button variant="outline" size="sm" onClick={() => router.back()} className="border-slate-800 text-slate-350 hover:bg-slate-900 hover:text-white">
          <ChevronLeft className="h-4 w-4 mr-1" /> Back
        </Button>
      </div>

      <PageHeader
        title="Booking Request Details"
        description={`Request code reference #${booking.id.slice(0, 8)}`}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side: Summary info */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-slate-800 bg-slate-950/40 backdrop-blur-md shadow-glass">
            <CardHeader className="flex flex-row items-center justify-between border-b border-slate-900 pb-4">
              <div>
                <CardTitle className="text-white text-lg font-semibold">Reservation Info</CardTitle>
                <CardDescription>Details of the equipment request</CardDescription>
              </div>
              <StatusBadge status={booking.status} type="booking" />
            </CardHeader>
            <CardContent className="pt-6 space-y-6">
              {/* Asset Box */}
              <div className="flex items-center space-x-3 bg-slate-900/20 p-4 rounded-xl border border-slate-900">
                <div className="h-12 w-12 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-500 shrink-0">
                  <Laptop className="h-6 w-6 text-slate-600" />
                </div>
                <div className="truncate">
                  <span className="text-[10px] text-slate-500 block">REQUESTED HARDWARE</span>
                  <span className="text-sm font-semibold text-slate-200 block truncate">{booking.asset?.name}</span>
                  <span className="text-[10px] text-slate-400 font-medium">Tag ID: {booking.asset?.assetTag}</span>
                </div>
              </div>

              {/* Schedule Dates */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-900/10 p-3 rounded-lg border border-slate-900/30">
                  <span className="text-[10px] text-slate-500 block">START DATE</span>
                  <span className="text-sm font-semibold text-slate-200">{formatDate(booking.startDate)}</span>
                </div>
                <div className="bg-slate-900/10 p-3 rounded-lg border border-slate-900/30">
                  <span className="text-[10px] text-slate-500 block">END DATE</span>
                  <span className="text-sm font-semibold text-slate-200">{formatDate(booking.endDate)}</span>
                </div>
              </div>

              {/* Purpose Notes */}
              <div className="space-y-1.5">
                <span className="text-[10px] font-semibold text-slate-500 block">BOOKING PURPOSE</span>
                <p className="text-sm text-slate-350 bg-slate-900/20 p-3 rounded-lg border border-slate-900/60 leading-relaxed italic">
                  "{booking.purpose}"
                </p>
              </div>

              {/* Rejection Notes if rejected */}
              {booking.rejectionNotes && (
                <div className="space-y-1.5 border-t border-rose-900/20 pt-4">
                  <span className="text-[10px] font-semibold text-rose-400 block flex items-center">
                    <AlertTriangle className="h-3.5 w-3.5 mr-1" /> REJECTION NOTES
                  </span>
                  <p className="text-xs text-rose-350 bg-rose-950/10 p-3 rounded-lg border border-rose-950/20 leading-relaxed">
                    {booking.rejectionNotes}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Side: Requester & Operations */}
        <div className="space-y-6">
          {/* User Details card */}
          <Card className="border-slate-800 bg-slate-950/40 backdrop-blur-md shadow-glass">
            <CardHeader className="pb-2">
              <CardTitle className="text-white text-sm font-semibold">Requester Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3.5">
              <div className="flex items-center space-x-3">
                <div className="h-9 w-9 rounded-full bg-slate-800 flex items-center justify-center text-slate-200 font-semibold text-xs border border-slate-700">
                  {booking.requester?.firstName?.charAt(0)}{booking.requester?.lastName?.charAt(0)}
                </div>
                <div className="truncate">
                  <p className="text-xs font-semibold text-slate-200">
                    {booking.requester?.firstName} {booking.requester?.lastName}
                  </p>
                  <p className="text-[10px] text-slate-500 truncate">{booking.requester?.email}</p>
                </div>
              </div>
              
              <div className="text-[10px] text-slate-500 border-t border-slate-900 pt-3 flex justify-between">
                <span>Requested At</span>
                <span className="font-semibold text-slate-400">{formatDate(booking.createdAt)}</span>
              </div>
            </CardContent>
          </Card>

          {/* Quick Operations card */}
          {isPending && (isRequester || canApprove) && (
            <Card className="border-slate-800 bg-slate-950/40 backdrop-blur-md shadow-glass">
              <CardHeader className="pb-2">
                <CardTitle className="text-white text-sm font-semibold">Operations</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col space-y-2">
                {canApprove && (
                  <>
                    <Button
                      onClick={handleApprove}
                      disabled={actionLoading}
                      className="w-full text-xs font-semibold h-9 bg-emerald-600 hover:bg-emerald-550 text-white shadow shadow-emerald-950/40"
                    >
                      <Check className="h-3.5 w-3.5 mr-1.5" /> Approve Request
                    </Button>
                    <Button
                      variant="outline"
                      onClick={handleReject}
                      disabled={actionLoading}
                      className="w-full text-xs font-semibold h-9 border-slate-800 text-rose-500 hover:bg-rose-950/20"
                    >
                      <X className="h-3.5 w-3.5 mr-1.5" /> Deny Request
                    </Button>
                  </>
                )}
                
                {isRequester && (
                  <Button
                    variant="outline"
                    onClick={handleCancel}
                    disabled={actionLoading}
                    className="w-full text-xs font-semibold h-9 border-slate-800 text-slate-350 hover:bg-slate-900"
                  >
                    <Trash2 className="h-3.5 w-3.5 mr-1.5 text-slate-500" /> Cancel Request
                  </Button>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
