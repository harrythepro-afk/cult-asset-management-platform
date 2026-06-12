"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import { Laptop } from "lucide-react";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace("/dashboard");
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-slate-950 text-slate-400">
        <div className="flex flex-col items-center space-y-4">
          <div className="h-8 w-8 animate-spin rounded-full border border-blue-500 border-t-transparent" />
          <span className="text-xs font-medium">Loading session...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-slate-950 relative overflow-hidden">
      {/* Decorative Blur Spheres */}
      <div className="absolute top-[-10%] left-[-10%] h-[30vw] w-[30vw] rounded-full bg-blue-500/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] h-[30vw] w-[30vw] rounded-full bg-indigo-500/10 blur-[120px] pointer-events-none" />

      {/* Left side: branding/welcome (desktop only) */}
      <div className="hidden lg:flex flex-col justify-between p-12 bg-slate-950 border-r border-slate-900 relative">
        <div className="flex items-center space-x-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-bold shadow-glass-glow">
            <Laptop className="h-5 w-5" />
          </div>
          <span className="text-xl font-bold bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
            CULT ASSETS
          </span>
        </div>

        <div className="space-y-4 max-w-md">
          <h1 className="text-4xl font-extrabold tracking-tight text-white leading-tight">
            Streamlined Asset Lifecycle Management.
          </h1>
          <p className="text-slate-400 leading-relaxed text-sm">
            Allocate hardware, schedule maintenance, process asset bookings, and track real-time conditions from a unified premium platform.
          </p>
        </div>

        <div className="text-xs text-slate-600">
          &copy; {new Date().getFullYear()} Cult Assets. All rights reserved.
        </div>
      </div>

      {/* Right side: actual login/register form */}
      <div className="flex items-center justify-center p-6 sm:p-12 relative z-10">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center justify-center space-x-2 mb-8">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-bold">
              <Laptop className="h-4 w-4" />
            </div>
            <span className="text-lg font-bold text-white">CULT ASSETS</span>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
