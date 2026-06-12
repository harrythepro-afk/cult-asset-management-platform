"use client";

import React, { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/shared/status-badge";
import { formatDate } from "@/lib/utils";
import { api } from "@/lib/api";
import { AssetIssue } from "@/types";
import { useToast } from "@/components/ui/use-toast";
import { ChevronLeft, Laptop, User, Calendar, FileText, CheckCircle2 } from "lucide-react";

interface IssueDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function IssueDetailPage({ params }: IssueDetailPageProps) {
  const resolvedParams = use(params);
  const { id } = resolvedParams;
  const router = useRouter();
  const { toast } = useToast();

  const [issue, setIssue] = useState<AssetIssue | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchIssueDetail();
  }, [id]);

  const fetchIssueDetail = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/issues/${id}`);
      setIssue(res.data.data);
    } catch (err: any) {
      console.error(err);
      toast({
        title: "Error loading checkout details",
        description: err.response?.data?.message || "Failed to load checkout file.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader title="Checkout Details" description="Loading details..." />
        <div className="max-w-3xl h-80 rounded-xl bg-slate-900/40 animate-pulse border border-slate-800" />
      </div>
    );
  }

  if (!issue) {
    return (
      <div className="py-12 text-center text-slate-500">
        <p className="text-sm font-semibold">Checkout log not found</p>
      </div>
    );
  }

  const hasReturned = !!issue.returnRecord;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <Button variant="outline" size="sm" onClick={() => router.back()} className="border-slate-800 text-slate-350 hover:bg-slate-900 hover:text-white">
          <ChevronLeft className="h-4 w-4 mr-1" /> Back
        </Button>
      </div>

      <PageHeader
        title="Checkout Details"
        description={`Checkout transaction ID #${issue.id.slice(0, 8)}`}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left main info */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-slate-800 bg-slate-950/40 backdrop-blur-md shadow-glass">
            <CardHeader className="flex flex-row items-center justify-between border-b border-slate-900 pb-4">
              <div>
                <h3 className="text-white text-md font-semibold">Allocation Logs</h3>
              </div>
              <StatusBadge status={issue.status} type="issue" />
            </CardHeader>
            <CardContent className="pt-6 space-y-6">
              {/* Asset Box */}
              <div className="flex items-center space-x-3 bg-slate-900/20 p-4 rounded-xl border border-slate-900">
                <div className="h-10 w-10 rounded bg-slate-900 border border-slate-800 flex items-center justify-center shrink-0">
                  <Laptop className="h-5 w-5 text-blue-400" />
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block uppercase font-semibold">EQUIPMENT</span>
                  <span className="text-sm font-semibold text-slate-200">{issue.asset?.name}</span>
                  <span className="text-[10px] text-slate-400 font-medium block">Tag: {issue.asset?.assetTag}</span>
                </div>
              </div>

              {/* Dates grid */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-900/10 p-3 rounded-lg border border-slate-900/40">
                  <span className="text-[10px] text-slate-500 block uppercase">ISSUE DATE</span>
                  <span className="text-xs font-semibold text-slate-200">{formatDate(issue.issueDate)}</span>
                </div>
                <div className="bg-slate-900/10 p-3 rounded-lg border border-slate-900/40">
                  <span className="text-[10px] text-slate-500 block uppercase">EXPECTED RETURN</span>
                  <span className="text-xs font-semibold text-slate-200">{formatDate(issue.expectedReturn)}</span>
                </div>
              </div>

              {/* Check out notes */}
              <div className="space-y-1.5">
                <span className="text-[10px] text-slate-500 block uppercase font-semibold">CHECKOUT NOTES</span>
                <p className="text-xs text-slate-400 bg-slate-900/20 p-3 rounded-lg border border-slate-900/60 leading-relaxed italic">
                  {issue.notes || "No additional handover specifications recorded."}
                </p>
              </div>

              {/* Return log block if returned */}
              {hasReturned && (
                <div className="border-t border-slate-900 pt-5 space-y-4">
                  <h4 className="text-sm font-semibold text-white flex items-center">
                    <CheckCircle2 className="h-4.5 w-4.5 mr-2 text-emerald-450" />
                    Receipt & Check-in File
                  </h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-slate-900/10 p-3 rounded-lg border border-slate-900/40">
                      <span className="text-[10px] text-slate-500 block uppercase">RETURN DATE</span>
                      <span className="text-xs font-semibold text-slate-200">{formatDate(issue.returnRecord?.returnDate)}</span>
                    </div>
                    <div className="bg-slate-900/10 p-3 rounded-lg border border-slate-900/40">
                      <span className="text-[10px] text-slate-500 block uppercase">CONDITION ON RECEIPT</span>
                      <div className="mt-1">
                        <StatusBadge status={issue.returnRecord?.conditionAtReturn} type="assetCondition" />
                      </div>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <span className="text-[10px] text-slate-500 block uppercase font-semibold">RETURN INSPECTION NOTES</span>
                    <p className="text-xs text-slate-400 bg-slate-900/20 p-3 rounded-lg border border-slate-900/60 leading-relaxed italic">
                      {issue.returnRecord?.notes || "No return damage or notes reported."}
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right timeline / people cards */}
        <div className="space-y-6">
          {/* People list card */}
          <Card className="border-slate-800 bg-slate-950/40 backdrop-blur-md shadow-glass">
            <CardHeader className="pb-3 border-b border-slate-900">
              <CardTitle className="text-white text-xs font-semibold uppercase tracking-wider">Stakeholders Involved</CardTitle>
            </CardHeader>
            <CardContent className="pt-4 space-y-4 text-xs">
              <div>
                <span className="text-slate-500 block font-semibold">ISSUED TO</span>
                <span className="font-semibold text-slate-350">{issue.issuedTo?.firstName} {issue.issuedTo?.lastName}</span>
                <span className="text-slate-550 block text-[10px]">{issue.issuedTo?.email}</span>
              </div>
              
              <div className="border-t border-slate-900 pt-3">
                <span className="text-slate-550 block font-semibold">ISSUED BY (AUTHORIZED)</span>
                <span className="font-semibold text-slate-350">{issue.issuedBy?.firstName} {issue.issuedBy?.lastName}</span>
                <span className="text-slate-550 block text-[10px]">{issue.issuedBy?.email}</span>
              </div>

              {hasReturned && issue.returnRecord?.receivedBy && (
                <div className="border-t border-slate-900 pt-3">
                  <span className="text-slate-550 block font-semibold">RECEIVED BY (AUTHORIZED)</span>
                  <span className="font-semibold text-slate-355">{issue.returnRecord?.receivedBy?.firstName} {issue.returnRecord?.receivedBy?.lastName}</span>
                  <span className="text-slate-550 block text-[10px]">{issue.returnRecord?.receivedBy?.email}</span>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
