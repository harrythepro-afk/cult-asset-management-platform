"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { UserMenu } from "./user-menu";
import { useNotifications } from "@/hooks/use-notifications";
import { 
  Menu, 
  Bell, 
  Search, 
  Check, 
  ArrowRight,
  Sparkles
} from "lucide-react";
import { 
  Popover, 
  PopoverContent, 
  PopoverTrigger 
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatDate } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface HeaderProps {
  onMenuClick: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onMenuClick }) => {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/assets?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-800/80 bg-slate-950/70 px-4 backdrop-blur-md">
      {/* Left items: mobile menu trigger & search */}
      <div className="flex flex-1 items-center space-x-4">
        <button
          onClick={onMenuClick}
          className="md:hidden h-8 w-8 flex items-center justify-center rounded-md text-slate-400 hover:text-white"
        >
          <Menu className="h-5 w-5" />
        </button>

        <form onSubmit={handleSearchSubmit} className="hidden sm:block max-w-sm w-full relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <Input
            type="search"
            placeholder="Search assets by tag, serial, or name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 bg-slate-900/40 border-slate-800 hover:border-slate-700/60 focus:border-blue-500 text-sm h-9"
          />
        </form>
      </div>

      {/* Right items: notifications & profile */}
      <div className="flex items-center space-x-3">
        {/* Notifications Popover */}
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="relative rounded-full text-slate-400 hover:text-white hover:bg-slate-900 active:scale-95 duration-100"
            >
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 h-4 w-4 rounded-full bg-blue-500 text-[10px] font-bold text-white flex items-center justify-center border border-slate-950 animate-pulse">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-80 p-0 border border-slate-800 bg-slate-950/95 backdrop-blur-md" align="end">
            <div className="flex items-center justify-between p-4 border-b border-slate-850">
              <span className="font-semibold text-sm text-slate-100 flex items-center space-x-1.5">
                <Bell className="h-4 w-4 text-blue-400" />
                <span>Notifications</span>
              </span>
              {unreadCount > 0 && (
                <button
                  onClick={markAllAsRead}
                  className="text-xs text-blue-400 hover:text-blue-300 font-medium transition-colors"
                >
                  Mark all as read
                </button>
              )}
            </div>
            
            <div className="max-h-64 overflow-y-auto no-scrollbar">
              {notifications.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-500 flex flex-col items-center justify-center space-y-2">
                  <Sparkles className="h-6 w-6 text-slate-600" />
                  <span>No notifications yet.</span>
                </div>
              ) : (
                <div className="flex flex-col divide-y divide-slate-900">
                  {notifications.slice(0, 5).map((n) => (
                    <div
                      key={n.id}
                      onClick={() => markAsRead(n.id)}
                      className={cn(
                        "p-3.5 text-xs transition-colors hover:bg-slate-900/60 cursor-pointer flex flex-col space-y-1 relative",
                        !n.isRead && "bg-blue-600/5"
                      )}
                    >
                      {!n.isRead && (
                        <span className="absolute left-2 top-4 h-1.5 w-1.5 rounded-full bg-blue-500" />
                      )}
                      <div className="flex justify-between items-start pl-2">
                        <span className={cn("font-semibold truncate pr-4 text-slate-200", !n.isRead && "text-blue-400")}>
                          {n.title}
                        </span>
                        <span className="text-[10px] text-slate-500 whitespace-nowrap">
                          {formatDate(n.createdAt, "h:mm a")}
                        </span>
                      </div>
                      <p className="text-slate-400 leading-relaxed pl-2 line-clamp-2">
                        {n.message}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="p-3 border-t border-slate-850 text-center bg-slate-950/50">
              <Link
                href="/notifications"
                className="text-xs text-slate-400 hover:text-white font-medium inline-flex items-center space-x-1.5 transition-colors"
              >
                <span>View all notifications</span>
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </PopoverContent>
        </Popover>

        <span className="h-6 w-[1px] bg-slate-800" />

        {/* Profile User Dropdown */}
        <UserMenu />
      </div>
    </header>
  );
};

export default Header;
