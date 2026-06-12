"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/contexts/auth-context";
import { NavLinks } from "./nav-links";
import { 
  Menu, 
  X, 
  ChevronLeft, 
  ChevronRight, 
  Laptop, 
  User, 
  LogOut 
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface SidebarProps {
  className?: string;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ className, isOpen, setIsOpen }) => {
  const { user, logout } = useAuth();
  const [isCollapsed, setIsCollapsed] = useState(false);

  if (!user) return null;

  return (
    <>
      {/* Mobile Sidebar overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden transition-all duration-300"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Main Sidebar Panel */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex flex-col border-r border-slate-800/80 bg-slate-950 transition-all duration-300 md:translate-x-0 md:sticky md:top-0 md:h-screen shrink-0 glass-panel shadow-glass",
          isOpen ? "translate-x-0" : "-translate-x-full",
          isCollapsed ? "w-16" : "w-64",
          className
        )}
      >
        {/* Header / Brand */}
        <div className="flex h-16 items-center justify-between px-4 border-b border-slate-800/60 bg-slate-950/20">
          <Link href="/dashboard" className="flex items-center space-x-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-bold shadow-glass-glow">
              <Laptop className="h-4 w-4" />
            </div>
            {!isCollapsed && (
              <span className="text-lg font-bold bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
                CULT ASSETS
              </span>
            )}
          </Link>

          {/* Collapse toggle button for desktop */}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="hidden md:flex h-6 w-6 items-center justify-center rounded-md border border-slate-850 hover:bg-slate-900 text-slate-400 hover:text-white transition-all"
          >
            {isCollapsed ? <ChevronRight className="h-3.5 w-3.5" /> : <ChevronLeft className="h-3.5 w-3.5" />}
          </button>

          {/* Close button for mobile */}
          <button
            onClick={() => setIsOpen(false)}
            className="md:hidden flex h-8 w-8 items-center justify-center rounded-md text-slate-400 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Nav Area */}
        <div className="flex-1 overflow-y-auto no-scrollbar">
          {isCollapsed ? (
            <div className="flex flex-col items-center py-4 space-y-4">
              <NavLinks userRole={user.role?.name} onItemClick={() => setIsOpen(false)} />
            </div>
          ) : (
            <NavLinks userRole={user.role?.name} onItemClick={() => setIsOpen(false)} />
          )}
        </div>

        {/* Bottom Profile info */}
        <div className="p-4 border-t border-slate-800/80 bg-slate-950/20">
          {isCollapsed ? (
            <div className="flex justify-center">
              <Button
                variant="ghost"
                size="icon"
                onClick={logout}
                className="text-rose-500 hover:bg-rose-950/20 hover:text-rose-400"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2 truncate">
                <div className="h-8 w-8 rounded-full bg-slate-800 flex items-center justify-center text-slate-200 font-semibold text-xs border border-slate-700">
                  {user.firstName?.charAt(0)}{user.lastName?.charAt(0)}
                </div>
                <div className="truncate">
                  <p className="text-xs font-semibold text-slate-200">
                    {user.firstName} {user.lastName}
                  </p>
                  <p className="text-[10px] text-slate-400 truncate">{user.email}</p>
                </div>
              </div>
              <button
                onClick={logout}
                className="text-slate-400 hover:text-rose-400 hover:bg-rose-950/20 p-1.5 rounded-md transition-colors shrink-0"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
