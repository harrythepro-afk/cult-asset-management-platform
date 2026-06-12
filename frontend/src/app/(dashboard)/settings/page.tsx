"use client";

import React, { useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/contexts/auth-context";
import { useToast } from "@/components/ui/use-toast";
import { Settings, Shield, Bell, Wrench, Sparkles, CheckCircle2 } from "lucide-react";

export default function SettingsPage() {
  const { user, hasPermission } = useAuth();
  const { toast } = useToast();

  const isAdmin = user?.role?.name === "ADMIN";

  // Preferences State
  const [prefLoading, setPrefLoading] = useState(false);
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [pushNotifs, setPushNotifs] = useState(true);
  const [realtimeUpdates, setRealtimeUpdates] = useState(true);

  // System Config State
  const [sysLoading, setSysLoading] = useState(false);
  const [sysConfig, setSysConfig] = useState({
    tagPrefix: "AST-",
    autoApproval: "FALSE",
    maxBookingDays: "30",
    allowSelfRegister: "TRUE",
  });

  const handlePrefSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPrefLoading(true);
    setTimeout(() => {
      setPrefLoading(false);
      toast({ title: "Preferences saved successfully", variant: "success" });
    }, 400);
  };

  const handleSysSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSysLoading(true);
    setTimeout(() => {
      setSysLoading(false);
      toast({ title: "System configuration saved successfully", variant: "success" });
    }, 500);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <PageHeader
        title="Settings & System Config"
        description="Configure account preferences, email subscription filters, and enterprise configurations."
      />

      <Tabs defaultValue="preferences" className="w-full">
        <TabsList className="bg-slate-900/60 border border-slate-800 p-0.5 text-slate-400 h-9.5">
          <TabsTrigger value="preferences" className="text-xs data-[state=active]:bg-slate-950 data-[state=active]:text-white h-8.5">
            <Bell className="h-3.5 w-3.5 mr-1.5" /> Notifications & Theme
          </TabsTrigger>
          {isAdmin && (
            <TabsTrigger value="system" className="text-xs data-[state=active]:bg-slate-950 data-[state=active]:text-white h-8.5">
              <Shield className="h-3.5 w-3.5 mr-1.5" /> System Administration
            </TabsTrigger>
          )}
        </TabsList>

        {/* User Preferences Tab */}
        <TabsContent value="preferences" className="pt-4 mt-0">
          <Card className="border border-slate-800 bg-slate-950/40 backdrop-blur-md shadow-glass">
            <CardHeader>
              <CardTitle className="text-white text-sm font-semibold">User Preferences</CardTitle>
              <CardDescription>Manage how you receive alerts and system updates</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handlePrefSubmit} className="space-y-5">
                <div className="space-y-4">
                  {/* Email alerts */}
                  <div className="flex items-center justify-between p-3 rounded-lg bg-slate-900/10 border border-slate-900">
                    <div className="space-y-0.5">
                      <Label htmlFor="emailAlerts" className="text-xs font-semibold text-slate-200">Email Notifications</Label>
                      <p className="text-[10px] text-slate-500">Receive copy of booking approvals and checkout receipts via email</p>
                    </div>
                    <input
                      id="emailAlerts"
                      type="checkbox"
                      checked={emailAlerts}
                      onChange={(e) => setEmailAlerts(e.target.checked)}
                      className="h-4 w-4 bg-slate-900 border-slate-850 rounded focus:ring-blue-500 text-blue-600"
                    />
                  </div>

                  {/* Push Notifications */}
                  <div className="flex items-center justify-between p-3 rounded-lg bg-slate-900/10 border border-slate-900">
                    <div className="space-y-0.5">
                      <Label htmlFor="pushNotifs" className="text-xs font-semibold text-slate-200">System Desktop Notifications</Label>
                      <p className="text-[10px] text-slate-500">Enable banner alerts on your screen when updates occur</p>
                    </div>
                    <input
                      id="pushNotifs"
                      type="checkbox"
                      checked={pushNotifs}
                      onChange={(e) => setPushNotifs(e.target.checked)}
                      className="h-4 w-4 bg-slate-900 border-slate-850 rounded focus:ring-blue-500 text-blue-600"
                    />
                  </div>

                  {/* Real-time Socket sync */}
                  <div className="flex items-center justify-between p-3 rounded-lg bg-slate-900/10 border border-slate-900">
                    <div className="space-y-0.5">
                      <Label htmlFor="realtimeUpdates" className="text-xs font-semibold text-slate-200">Real-time Connection</Label>
                      <p className="text-[10px] text-slate-500">Allow background Socket.io streams to push notification counts live</p>
                    </div>
                    <input
                      id="realtimeUpdates"
                      type="checkbox"
                      checked={realtimeUpdates}
                      onChange={(e) => setRealtimeUpdates(e.target.checked)}
                      className="h-4 w-4 bg-slate-900 border-slate-850 rounded focus:ring-blue-500 text-blue-600"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <Button type="submit" disabled={prefLoading} className="shadow-glass-glow text-xs font-semibold h-8.5">
                    {prefLoading ? "Saving Preferences..." : "Save Preferences"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* System Administration Configuration Tab */}
        {isAdmin && (
          <TabsContent value="system" className="pt-4 mt-0">
            <Card className="border border-slate-800 bg-slate-950/40 backdrop-blur-md shadow-glass">
              <CardHeader>
                <CardTitle className="text-white text-sm font-semibold">Enterprise Policies</CardTitle>
                <CardDescription>Adjust global configuration rules and registry systems</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSysSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="tagPrefix">Asset Tag Prefix</Label>
                      <Input
                        id="tagPrefix"
                        value={sysConfig.tagPrefix}
                        onChange={(e) => setSysConfig({ ...sysConfig, tagPrefix: e.target.value })}
                        className="bg-slate-900 border-slate-800 text-slate-100 font-mono text-xs h-9"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="maxBookingDays">Maximum Reservation Scope (Days)</Label>
                      <Input
                        id="maxBookingDays"
                        type="number"
                        value={sysConfig.maxBookingDays}
                        onChange={(e) => setSysConfig({ ...sysConfig, maxBookingDays: e.target.value })}
                        className="bg-slate-900 border-slate-800 text-slate-100 text-xs h-9"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="autoApproval">Auto-Approve Employee Bookings</Label>
                      <select
                        id="autoApproval"
                        value={sysConfig.autoApproval}
                        onChange={(e) => setSysConfig({ ...sysConfig, autoApproval: e.target.value })}
                        className="w-full h-9 bg-slate-900 border border-slate-800 rounded-md px-3 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      >
                        <option value="TRUE">Enable Auto Approvals</option>
                        <option value="FALSE">Require Manager Approvals</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="allowSelfRegister">Self Registration Signup</Label>
                      <select
                        id="allowSelfRegister"
                        value={sysConfig.allowSelfRegister}
                        onChange={(e) => setSysConfig({ ...sysConfig, allowSelfRegister: e.target.value })}
                        className="w-full h-9 bg-slate-900 border border-slate-800 rounded-md px-3 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      >
                        <option value="TRUE">Allow Anyone to Signup</option>
                        <option value="FALSE">Restrict Signups (Invite Only)</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex justify-end pt-4 border-t border-slate-900">
                    <Button type="submit" disabled={sysLoading} className="shadow-glass-glow text-xs font-semibold h-8.5">
                      {sysLoading ? "Updating policies..." : "Apply Global Policies"}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
}
