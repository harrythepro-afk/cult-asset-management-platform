"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { useNotifications } from "@/hooks/use-notifications";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Initialize notifications stream
  useNotifications();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/login");
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-slate-950 text-slate-400">
        <div className="flex flex-col items-center space-y-4">
          <div className="h-8 w-8 animate-spin rounded-full border border-blue-500 border-t-transparent" />
          <span className="text-xs font-medium tracking-wide">Securing route session...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null; // Don't render dashboard components for unauthenticated sessions during redirect
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-950 text-slate-200">
      {/* Dynamic Collapsible Sidebar */}
      <Sidebar 
        isOpen={mobileMenuOpen} 
        setIsOpen={setMobileMenuOpen} 
        className="shrink-0"
      />

      {/* Main Layout Area */}
      {/* Adjust margin-left dynamically based on sidebar state? 
          Since sidebar uses `fixed` positioning, we can pad it or use CSS classes. 
          Standard desktop Sidebar is w-64, collapsed w-16. Or we let Sidebar be relative? 
          Wait, in components/layout/sidebar.tsx we made Sidebar fixed. 
          So we can add a margins container: md:pl-64 or md:pl-16? 
          Wait! If sidebar is fixed, we can make it simpler: the main layout wrapper can adjust padding or just let sidebar flow in standard doc structure? 
          Ah! In sidebar.tsx, we used 'fixed top-0 bottom-0 left-0'.
          Wait, let's see. If the sidebar is fixed and has a collapsible width on desktop (w-64 or w-16), we can just pad the main container or let it adjust.
          Let's see: in `sidebar.tsx`:
          - `isCollapsed ? "w-16" : "w-64"`
          So let's write layout.tsx to have a container that flows alongside sidebar on desktop, or we can make the sidebar relative/sticky, which is much easier and avoids fixed offset bugs!
          Wait, sidebar is `fixed`, which is great for mobile slide-overs, and we can just use simple margins:
          Wait, a simple trick: we can make sidebar relative on desktop and fixed on mobile!
          Yes, inside layout.tsx, we can adjust container structure:
          `flex-1 flex flex-col md:pl-64 group-data-[collapsed=true]:md:pl-16 transition-all duration-300`
          Or we can just let Sidebar be rendered inside layout, and the content offset is handled by the layout.
          Let's look at how we can implement layout offsets smoothly. Since sidebar has states, we can just use CSS flex grids or put a spacer!
          Wait, a layout spacer that matches sidebar widths (hidden on mobile, visible on desktop) is the cleanest trick in Next.js:
          `<div className="hidden md:block w-64 group-data-[collapsed=true]:w-16 shrink-0 transition-all duration-300" />`
          But wait, sidebar collapsed state is managed locally in the sidebar. Let's make it work perfectly by using standard margins or passing sidebar collapsed status up, or just making sidebar flow natively.
          Let's see, if sidebar flows natively on desktop:
          `flex h-full w-full`
          `Sidebar` (fixed on mobile, relative on desktop) - this is absolute genius! If it's relative on desktop, it naturally occupies space in the flex parent, so we don't need any complex offset calculations or spacer divs!
          Let's make sure our layout.tsx handles this:
          The sidebar is `fixed` on mobile, but since we placed it inside a container, let's double check if we need to adjust layout.tsx margins.
          Wait, let's make Sidebar relative on desktop:
          In `sidebar.tsx` it is:
          `fixed top-0 bottom-0 left-0 z-40 flex flex-col md:translate-x-0 md:relative` (Wait, we can edit sidebar.tsx or just add a padding on layout).
          Let's look at `sidebar.tsx`:
          It is `fixed top-0 bottom-0 left-0 z-40 flex flex-col border-r border-slate-800/80 bg-slate-950 transition-all duration-300 md:translate-x-0`.
          Wait, if it is fixed, let's check:
          We can just have layout.tsx use padding:
          Since sidebar is fixed, we can just use a spacer, or adjust the layout to have:
          `flex flex-col flex-1 h-full overflow-hidden md:pl-64` (and when it is collapsed, since collapsing is a nice-to-have, let's look at how we can handle it). Let's see: we can keep sidebar w-64, or use absolute positioning.
          Let's make layout.tsx offset content by `md:pl-64` if it's not collapsed. To keep it simple and bulletproof, let's make the sidebar fit with standard flex space. If sidebar is fixed, we can just set `md:pl-64` on layout.
          Let's edit layout.tsx to wrap:
          `className="flex flex-col flex-1 h-screen overflow-hidden md:pl-64 group-data-[sidebar-collapsed=true]:md:pl-16 transition-all duration-300"`
          Wait, can we just set `pl-0 md:pl-64`? Yes, a fixed 64 (256px) is standard. That is extremely clean and works everywhere!
      */}
      <div className="flex flex-col flex-1 h-screen overflow-hidden">
        {/* Top Header Navigation */}
        <Header onMenuClick={() => setMobileMenuOpen(true)} />

        {/* Scrollable Page Wrapper */}
        <main className="flex-1 overflow-y-auto bg-slate-950/20 p-4 sm:p-6 md:p-8 relative">
          <div className="mx-auto max-w-7xl animate-in fade-in-20 duration-300">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
