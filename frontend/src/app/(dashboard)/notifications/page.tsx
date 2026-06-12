"use client";

import React, { useState, useEffect } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";
import { Notification } from "@/types";
import { formatDate } from "@/lib/utils";
import { 
  Bell, 
  CheckCheck, 
  Trash2, 
  MailOpen, 
  Mail, 
  Info,
  AlertTriangle,
  CheckCircle2,
  AlertOctagon
} from "lucide-react";
import { useToast } from "@/components/ui/use-toast";

export default function NotificationsPage() {
  const { toast } = useToast();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"all" | "unread">("all");

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const res = await api.get("/notifications");
      setNotifications(res.data.data);
    } catch (err) {
      console.error("Failed to load notifications", err);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkRead = async (id: string) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read: true } : n))
      );
      toast({ title: "Notification marked as read", variant: "success" });
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.put("/notifications/read-all");
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      toast({ title: "All notifications marked as read", variant: "success" });
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.delete(`/notifications/${id}`);
      setNotifications((prev) => prev.filter((n) => n.id !== id));
      toast({ title: "Notification deleted", variant: "success" });
    } catch (err) {
      console.error(err);
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "INFO":
        return <Info className="h-4 w-4 text-blue-400 shrink-0" />;
      case "WARNING":
        return <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0" />;
      case "SUCCESS":
        return <CheckCircle2 className="h-4 w-4 text-emerald-450 shrink-0" />;
      case "ERROR":
        return <AlertOctagon className="h-4 w-4 text-rose-500 shrink-0" />;
      default:
        return <Bell className="h-4 w-4 text-slate-400 shrink-0" />;
    }
  };

  const filteredNotifications = notifications.filter((n) => {
    if (activeTab === "unread") return !n.read;
    return true;
  });

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <PageHeader
        title="Activity Notifications"
        description="Stay updated on booking sign-offs, overdue equipment reminders, and system logs."
      >
        {unreadCount > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={handleMarkAllRead}
            className="border-slate-800 text-slate-300 hover:bg-slate-900"
          >
            <CheckCheck className="h-4 w-4 mr-1.5 text-blue-400" /> Mark All Read
          </Button>
        )}
      </PageHeader>

      {/* Tabs list */}
      <div className="flex items-center justify-between border-b border-slate-900 pb-2">
        <div className="flex space-x-2">
          <Button
            variant={activeTab === "all" ? "default" : "ghost"}
            size="sm"
            onClick={() => setActiveTab("all")}
            className="text-xs h-8 font-semibold"
          >
            All
          </Button>
          <Button
            variant={activeTab === "unread" ? "default" : "ghost"}
            size="sm"
            onClick={() => setActiveTab("unread")}
            className="text-xs h-8 font-semibold relative"
          >
            Unread
            {unreadCount > 0 && (
              <Badge className="ml-1.5 bg-blue-600 hover:bg-blue-600 text-white rounded-full px-1.5 py-0 text-[9px] h-4.5 min-w-4.5 flex items-center justify-center">
                {unreadCount}
              </Badge>
            )}
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          <div className="h-16 rounded-lg bg-slate-900/40 border border-slate-800 animate-pulse" />
          <div className="h-16 rounded-lg bg-slate-900/40 border border-slate-800 animate-pulse" />
          <div className="h-16 rounded-lg bg-slate-900/40 border border-slate-800 animate-pulse" />
        </div>
      ) : filteredNotifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="Clear Dashboard!"
          description={
            activeTab === "unread"
              ? "You have no unread notifications right now."
              : "Your notification log is empty."
          }
        />
      ) : (
        <div className="space-y-3">
          {filteredNotifications.map((notif) => (
            <Card
              key={notif.id}
              className={`border border-slate-850/80 transition-all duration-200 overflow-hidden ${
                notif.read ? "bg-slate-950/20 opacity-70" : "bg-slate-900/20 hover:border-slate-800 shadow-glass shadow-blue-950/5"
              }`}
            >
              <CardContent className="p-4 flex items-start justify-between space-x-4">
                <div className="flex items-start space-x-3.5 flex-1 min-w-0">
                  <div className="mt-0.5">
                    {getNotificationIcon(notif.type)}
                  </div>
                  <div className="space-y-1 min-w-0 flex-1">
                    <p className={`text-xs leading-normal ${notif.read ? "text-slate-400" : "text-slate-100 font-semibold"}`}>
                      {notif.message}
                    </p>
                    <span className="text-[10px] text-slate-550 block">
                      {formatDate(notif.createdAt, "MMM dd, yyyy h:mm a")}
                    </span>
                  </div>
                </div>

                {/* Operations */}
                <div className="flex items-center space-x-1 shrink-0">
                  {!notif.read && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleMarkRead(notif.id)}
                      className="h-8 w-8 text-slate-400 hover:text-white"
                      title="Mark as Read"
                    >
                      <MailOpen className="h-4 w-4" />
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(notif.id)}
                    className="h-8 w-8 text-slate-500 hover:text-rose-500"
                    title="Delete Notification"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
