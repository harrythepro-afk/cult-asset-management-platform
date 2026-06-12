import { type ClassValue, clsx } from "clsx";
import { format, parseISO } from "date-fns";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateString?: string | Date, pattern = "MMM dd, yyyy"): string {
  if (!dateString) return "N/A";
  try {
    const date = typeof dateString === "string" ? parseISO(dateString) : dateString;
    return format(date, pattern);
  } catch (error) {
    return "Invalid date";
  }
}

export function formatDateTime(dateString?: string | Date): string {
  return formatDate(dateString, "MMM dd, yyyy hh:mm a");
}

export function formatCurrency(amount?: number | string | null): string {
  if (amount === null || amount === undefined) return "N/A";
  const num = typeof amount === "string" ? parseFloat(amount) : amount;
  if (isNaN(num)) return "N/A";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(num);
}

export function truncateText(text?: string, length = 60): string {
  if (!text) return "";
  if (text.length <= length) return text;
  return text.substring(0, length) + "...";
}

export function getStatusColor(status: string) {
  switch (status) {
    case "AVAILABLE":
      return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
    case "BOOKED":
      return "bg-blue-500/10 text-blue-400 border-blue-500/20";
    case "ISSUED":
      return "bg-purple-500/10 text-purple-400 border-purple-500/20";
    case "UNDER_MAINTENANCE":
      return "bg-amber-500/10 text-amber-400 border-amber-500/20";
    case "RETIRED":
      return "bg-slate-500/10 text-slate-400 border-slate-500/20";
    case "LOST":
      return "bg-rose-500/10 text-rose-400 border-rose-500/20";
    default:
      return "bg-slate-500/10 text-slate-400 border-slate-500/20";
  }
}

export function getConditionColor(condition: string) {
  switch (condition) {
    case "NEW":
      return "bg-teal-500/10 text-teal-400 border-teal-500/20";
    case "GOOD":
      return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
    case "FAIR":
      return "bg-amber-500/10 text-amber-400 border-amber-500/20";
    case "POOR":
      return "bg-orange-500/10 text-orange-400 border-orange-500/20";
    case "DAMAGED":
      return "bg-rose-500/10 text-rose-400 border-rose-500/20";
    default:
      return "bg-slate-500/10 text-slate-400 border-slate-500/20";
  }
}

export function getBookingStatusColor(status: string) {
  switch (status) {
    case "PENDING":
      return "bg-amber-500/10 text-amber-400 border-amber-500/20";
    case "APPROVED":
      return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
    case "REJECTED":
      return "bg-rose-500/10 text-rose-400 border-rose-500/20";
    case "CANCELLED":
      return "bg-slate-500/10 text-slate-400 border-slate-500/20";
    case "FULFILLED":
      return "bg-blue-500/10 text-blue-400 border-blue-500/20";
    default:
      return "bg-slate-500/10 text-slate-400 border-slate-500/20";
  }
}

export function getIssueStatusColor(status: string) {
  switch (status) {
    case "ISSUED":
      return "bg-purple-500/10 text-purple-400 border-purple-500/20";
    case "RETURNED":
      return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
    case "OVERDUE":
      return "bg-rose-500/10 text-rose-400 border-rose-500/20";
    default:
      return "bg-slate-500/10 text-slate-400 border-slate-500/20";
  }
}

export function getMaintenanceStatusColor(status: string) {
  switch (status) {
    case "SCHEDULED":
      return "bg-blue-500/10 text-blue-400 border-blue-500/20";
    case "IN_PROGRESS":
      return "bg-amber-500/10 text-amber-400 border-amber-500/20";
    case "COMPLETED":
      return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
    case "CANCELLED":
      return "bg-rose-500/10 text-rose-400 border-rose-500/20";
    default:
      return "bg-slate-500/10 text-slate-400 border-slate-500/20";
  }
}
