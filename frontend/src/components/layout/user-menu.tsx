"use client";

import React from "react";
import Link from "next/link";
import { useAuth } from "@/contexts/auth-context";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User, LogOut, Shield } from "lucide-react";

export const UserMenu: React.FC = () => {
  const { user, logout } = useAuth();

  if (!user) return null;

  const initials = `${user.firstName?.charAt(0) || ""}${user.lastName?.charAt(0) || ""}`;
  const fullName = `${user.firstName} ${user.lastName}`;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="focus:outline-none focus:ring-0 active:scale-95 transition-all duration-150 rounded-full">
        <Avatar className="h-9 w-9 border border-slate-800 hover:border-slate-700 hover:scale-105 transition-all duration-200 cursor-pointer">
          {user.avatar && (
            <AvatarImage
              src={user.avatar.startsWith("http") ? user.avatar : `${process.env.NEXT_PUBLIC_API_URL?.replace("/api", "")}${user.avatar}`}
              alt={fullName}
            />
          )}
          <AvatarFallback>{initials}</AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      
      <DropdownMenuContent className="w-56 mt-2 border border-slate-800/80 bg-slate-950/95 backdrop-blur-md" align="end">
        <DropdownMenuLabel className="flex flex-col space-y-1">
          <p className="text-sm font-semibold text-slate-100">{fullName}</p>
          <p className="text-xs text-slate-400 font-normal truncate">{user.email}</p>
          <div className="flex items-center space-x-1 mt-1 text-[10px] text-blue-400 font-medium bg-blue-500/10 px-1.5 py-0.5 rounded-full w-max border border-blue-500/20">
            <Shield className="h-2.5 w-2.5" />
            <span>{user.role?.name}</span>
          </div>
        </DropdownMenuLabel>
        
        <DropdownMenuSeparator className="bg-slate-850" />
        
        <DropdownMenuItem asChild className="hover:bg-slate-900 cursor-pointer">
          <Link href="/profile" className="flex items-center w-full">
            <User className="mr-2 h-4 w-4 text-slate-400" />
            <span>My Profile</span>
          </Link>
        </DropdownMenuItem>
        
        <DropdownMenuSeparator className="bg-slate-850" />
        
        <DropdownMenuItem
          onClick={logout}
          className="hover:bg-rose-950/20 hover:text-rose-400 text-rose-500 cursor-pointer"
        >
          <LogOut className="mr-2 h-4 w-4" />
          <span>Log out</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default UserMenu;
