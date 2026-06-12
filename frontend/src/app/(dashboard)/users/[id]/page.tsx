"use client";

import React, { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/shared/status-badge";
import { formatDate } from "@/lib/utils";
import { api } from "@/lib/api";
import { User, AssetBooking, AssetIssue } from "@/types";
import { useToast } from "@/components/ui/use-toast";
import { ChevronLeft, User as UserIcon, Calendar, Laptop, Mail, Building, Key } from "lucide-react";
import { BookingTable } from "@/components/bookings/booking-table";
import { IssueTable } from "@/components/issues/issue-table";

interface UserDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function UserDetailPage({ params }: UserDetailPageProps) {
  const resolvedParams = use(params);
  const { id } = resolvedParams;
  const router = useRouter();
  const { toast } = useToast();

  const [profile, setProfile] = useState<User | null>(null);
  const [bookings, setBookings] = useState<AssetBooking[]>([]);
  const [issues, setIssues] = useState<AssetIssue[]>([]);
  const [loading, setLoading] = useState(true);

  // Lists state
  const [bookingPage, setBookingPage] = useState(1);
  const [bookingTotal, setBookingTotal] = useState(1);
  const [issuePage, setIssuePage] = useState(1);
  const [issueTotal, setIssueTotal] = useState(1);

  useEffect(() => {
    fetchProfileAndHistory();
  }, [id, bookingPage, issuePage]);

  const fetchProfileAndHistory = async () => {
    setLoading(true);
    try {
      const [userRes, bookingsRes, issuesRes] = await Promise.all([
        api.get(`/users/${id}`),
        api.get(`/bookings?requesterId=${id}&page=${bookingPage}&limit=5`),
        api.get(`/issues?issuedToId=${id}&page=${issuePage}&limit=5`),
      ]);

      setProfile(userRes.data.data);
      setBookings(bookingsRes.data.data || []);
      setIssues(issuesRes.data.data || []);
      
      const bMeta = bookingsRes.data.meta;
      if (bMeta) setBookingTotal(bMeta.totalPages);
      
      const iMeta = issuesRes.data.meta;
      if (iMeta) setIssueTotal(iMeta.totalPages);
    } catch (err: any) {
      console.error(err);
      toast({
        title: "Error loading user profile",
        description: err.response?.data?.message || "Failed to load employee files.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading && !profile) {
    return (
      <div className="space-y-6">
        <PageHeader title="Employee File" description="Loading profile timeline..." />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="h-64 rounded-xl bg-slate-900/40 animate-pulse border border-slate-800" />
          <div className="lg:col-span-2 h-96 rounded-xl bg-slate-900/40 animate-pulse border border-slate-800" />
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="py-12 text-center text-slate-500">
        <p className="text-sm font-semibold">User account profile not found</p>
      </div>
    );
  }

  const initials = `${profile.firstName?.charAt(0) || ""}${profile.lastName?.charAt(0) || ""}`;

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between">
        <Button variant="outline" size="sm" onClick={() => router.back()} className="border-slate-800 text-slate-350 hover:bg-slate-900 hover:text-white">
          <ChevronLeft className="h-4 w-4 mr-1" /> Back
        </Button>
      </div>

      <PageHeader
        title="Employee File & Timelines"
        description={`Registry index for ${profile.firstName} ${profile.lastName}`}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column - profile details */}
        <div className="space-y-6">
          <Card className="border-slate-800 bg-slate-950/40 backdrop-blur-md shadow-glass">
            <CardContent className="pt-6 flex flex-col items-center text-center space-y-4">
              <div className="h-16 w-16 rounded-full bg-slate-800 border-2 border-slate-700 flex items-center justify-center text-white text-lg font-bold">
                {initials}
              </div>
              <div>
                <h3 className="text-md font-semibold text-white">{profile.firstName} {profile.lastName}</h3>
                <span className="inline-flex items-center px-2 py-0.5 mt-1.5 rounded text-[9px] font-semibold bg-slate-900 border border-slate-800 text-blue-400">
                  {profile.role?.name || "EMPLOYEE"}
                </span>
              </div>

              <div className="w-full border-t border-slate-900 pt-4 text-xs text-left space-y-3">
                <div className="flex items-center space-x-2 text-slate-300">
                  <Mail className="h-4 w-4 text-slate-500 shrink-0" />
                  <span className="truncate">{profile.email}</span>
                </div>
                <div className="flex items-center space-x-2 text-slate-300">
                  <Building className="h-4 w-4 text-slate-500 shrink-0" />
                  <span>Dept: {profile.department?.name || "Unassigned"}</span>
                </div>
                <div className="flex items-center space-x-2 text-slate-300">
                  <Calendar className="h-4 w-4 text-slate-500 shrink-0" />
                  <span>Joined: {formatDate(profile.createdAt)}</span>
                </div>
                <div className="flex justify-between items-center text-[10px] text-slate-550 border-t border-slate-900/60 pt-3">
                  <span>Status</span>
                  <span className={profile.isActive ? "text-emerald-450 font-bold" : "text-rose-500 font-bold"}>
                    {profile.isActive ? "Active Account" : "Deactivated Account"}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right column - Tabs containing reservations and checkouts */}
        <div className="lg:col-span-2">
          <Tabs defaultValue="checkouts" className="w-full">
            <TabsList className="bg-slate-900/60 border border-slate-800 p-0.5 text-slate-400 h-9.5">
              <TabsTrigger value="checkouts" className="text-xs data-[state=active]:bg-slate-950 data-[state=active]:text-white h-8.5">
                <Laptop className="h-3.5 w-3.5 mr-1.5" /> Checked Out Equipment
              </TabsTrigger>
              <TabsTrigger value="bookings" className="text-xs data-[state=active]:bg-slate-950 data-[state=active]:text-white h-8.5">
                <Calendar className="h-3.5 w-3.5 mr-1.5" /> Booking Schedules
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="checkouts" className="pt-4 mt-0">
              <Card className="border-slate-800 bg-slate-950/40 backdrop-blur-md shadow-glass p-4">
                <IssueTable
                  issues={issues}
                  isLoading={loading}
                  currentPage={issuePage}
                  totalPages={issueTotal}
                  onPageChange={setIssuePage}
                  sortKey="issueDate"
                  sortOrder="desc"
                  onSortChange={() => {}}
                  limit={5}
                  onLimitChange={() => {}}
                />
              </Card>
            </TabsContent>

            <TabsContent value="bookings" className="pt-4 mt-0">
              <Card className="border-slate-800 bg-slate-950/40 backdrop-blur-md shadow-glass p-4">
                <BookingTable
                  bookings={bookings}
                  isLoading={loading}
                  onCancel={async (id) => {
                    await api.post(`/bookings/${id}/cancel`);
                    fetchProfileAndHistory();
                  }}
                  currentPage={bookingPage}
                  totalPages={bookingTotal}
                  onPageChange={setBookingPage}
                  sortKey="createdAt"
                  sortOrder="desc"
                  onSortChange={() => {}}
                  limit={5}
                  onLimitChange={() => {}}
                />
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
