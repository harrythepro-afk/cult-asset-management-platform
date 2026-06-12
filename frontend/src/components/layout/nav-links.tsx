"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_ITEMS } from "@/lib/constants";
import { RoleName } from "@/types";
import { cn } from "@/lib/utils";

interface NavLinksProps {
  userRole: RoleName;
  onItemClick?: () => void;
}

export const NavLinks: React.FC<NavLinksProps> = ({ userRole, onItemClick }) => {
  const pathname = usePathname();

  // Filter links by user role
  const filteredLinks = NAV_ITEMS.filter((item) => item.roles.includes(userRole));

  return (
    <nav className="flex flex-col space-y-1 px-2 py-4">
      {filteredLinks.map((item) => {
        const isActive = pathname === item.href || pathname?.startsWith(`${item.href}/`);
        const Icon = item.icon;

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onItemClick}
            className={cn(
              "flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group relative",
              isActive
                ? "bg-blue-600/10 text-blue-400 border border-blue-500/20 shadow-[0_0_15px_rgba(59,130,246,0.08)]"
                : "text-slate-400 hover:bg-slate-900 hover:text-slate-100 border border-transparent"
            )}
          >
            {/* Glow accent for active route */}
            {isActive && (
              <span className="absolute left-0 top-[20%] bottom-[20%] w-[3px] bg-blue-500 rounded-r-full shadow-[0_0_8px_rgba(59,130,246,0.8)]" />
            )}
            
            <Icon
              className={cn(
                "h-4 w-4 shrink-0 transition-all duration-200",
                isActive ? "text-blue-400 scale-110" : "text-slate-400 group-hover:text-slate-100"
              )}
            />
            
            <span className="truncate">{item.title}</span>
          </Link>
        );
      })}
    </nav>
  );
};

export default NavLinks;
