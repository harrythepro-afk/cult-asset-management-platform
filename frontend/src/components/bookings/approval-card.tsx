"use client";

import React, { useState } from "react";
import { AssetBooking } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";
import { Check, X, Calendar, User, Laptop } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

interface ApprovalCardProps {
  booking: AssetBooking;
  onApprove: (id: string) => void;
  onReject: (id: string, note: string) => void;
}

export const ApprovalCard: React.FC<ApprovalCardProps> = ({
  booking,
  onApprove,
  onReject,
}) => {
  const [loading, setLoading] = useState(false);
  const initials = `${booking.requester?.firstName?.charAt(0) || ""}${booking.requester?.lastName?.charAt(0) || ""}`;
  const requesterName = `${booking.requester?.firstName} ${booking.requester?.lastName}`;

  const handleApprove = async () => {
    setLoading(true);
    try {
      await onApprove(booking.id);
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async () => {
    const note = prompt("Please provide a brief reason for rejection:");
    if (note === null) return; // cancelled prompt
    
    setLoading(true);
    try {
      await onReject(booking.id, note);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="border border-slate-800 bg-slate-950/40 backdrop-blur-md hover:border-slate-700/60 transition-all duration-300 shadow-glass overflow-hidden">
      <div className="p-5 flex flex-col space-y-4">
        {/* Requester Info */}
        <div className="flex items-center space-x-3 pb-3 border-b border-slate-900">
          <Avatar className="h-9 w-9 border border-slate-800 bg-slate-900">
            <AvatarFallback className="text-slate-300 text-xs font-semibold">{initials}</AvatarFallback>
          </Avatar>
          <div className="truncate">
            <h4 className="text-sm font-semibold text-slate-200">{requesterName}</h4>
            <p className="text-[10px] text-slate-500 truncate">{booking.requester?.email}</p>
          </div>
        </div>

        {/* Asset details */}
        <div className="space-y-1">
          <span className="text-[10px] font-semibold text-slate-500 block uppercase">REQUESTED EQUIPMENT</span>
          <div className="flex items-center space-x-2 text-xs">
            <Laptop className="h-4 w-4 text-blue-400 shrink-0" />
            <span className="font-semibold text-slate-200 truncate">{booking.asset?.name}</span>
            <span className="text-slate-500 font-medium whitespace-nowrap">({booking.asset?.assetTag})</span>
          </div>
        </div>

        {/* Schedule */}
        <div className="space-y-1">
          <span className="text-[10px] font-semibold text-slate-500 block uppercase">RESERVATION PERIOD</span>
          <div className="flex items-center space-x-2 text-xs text-slate-300">
            <Calendar className="h-4 w-4 text-slate-500 shrink-0" />
            <span>{formatDate(booking.startDate)} to {formatDate(booking.endDate)}</span>
          </div>
        </div>

        {/* Purpose */}
        <div className="space-y-1 bg-slate-900/10 p-3 rounded-lg border border-slate-900/40">
          <span className="text-[10px] font-semibold text-slate-500 block uppercase">REASON FOR BOOKING</span>
          <p className="text-xs text-slate-400 leading-relaxed italic line-clamp-2">
            "{booking.purpose}"
          </p>
        </div>

        {/* Controls */}
        <div className="flex items-center space-x-2 pt-2">
          <Button
            size="sm"
            onClick={handleReject}
            disabled={loading}
            className="flex-1 bg-slate-900 hover:bg-rose-950/20 text-rose-500 border border-slate-850 hover:border-rose-900/40 text-xs h-8.5 font-semibold"
          >
            <X className="h-3.5 w-3.5 mr-1" /> Deny
          </Button>
          <Button
            size="sm"
            onClick={handleApprove}
            disabled={loading}
            className="flex-1 bg-emerald-600 hover:bg-emerald-550 text-white text-xs h-8.5 font-semibold shadow shadow-emerald-950/40"
          >
            <Check className="h-3.5 w-3.5 mr-1" /> Approve
          </Button>
        </div>
      </div>
    </Card>
  );
};

export default ApprovalCard;
