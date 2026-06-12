"use client";

import React, { useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/contexts/auth-context";
import { useToast } from "@/components/ui/use-toast";
import { api } from "@/lib/api";
import { User, Key, Shield } from "lucide-react";

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const { toast } = useToast();

  // Profile Form State
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileData, setProfileData] = useState({
    firstName: user?.firstName || "",
    lastName: user?.lastName || "",
  });

  // Password Form State
  const [pwdLoading, setPwdLoading] = useState(false);
  const [pwdData, setPwdData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const handleProfileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setProfileData({ ...profileData, [e.target.id]: e.target.value });
  };

  const handlePwdChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPwdData({ ...pwdData, [e.target.id]: e.target.value });
  };

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!profileData.firstName.trim() || !profileData.lastName.trim()) {
      toast({ title: "Name fields cannot be empty", variant: "destructive" });
      return;
    }

    setProfileLoading(true);
    try {
      const res = await api.put(`/users/${user.id}`, {
        firstName: profileData.firstName.trim(),
        lastName: profileData.lastName.trim(),
      });

      // Update auth context state with modified user properties
      const updatedUser = res.data.data;
      updateProfile(updatedUser);

      toast({ title: "Profile updated successfully", variant: "success" });
    } catch (err: any) {
      toast({
        title: err.response?.data?.message || "Failed to update profile",
        variant: "destructive",
      });
    } finally {
      setProfileLoading(false);
    }
  };

  const handlePwdSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { currentPassword, newPassword, confirmPassword } = pwdData;

    if (!currentPassword || !newPassword || !confirmPassword) {
      toast({ title: "All password fields are required", variant: "destructive" });
      return;
    }

    if (newPassword !== confirmPassword) {
      toast({ title: "New passwords do not match", variant: "destructive" });
      return;
    }

    if (newPassword.length < 6) {
      toast({ title: "Password must be at least 6 characters", variant: "destructive" });
      return;
    }

    setPwdLoading(true);
    try {
      await api.post("/auth/change-password", {
        currentPassword,
        newPassword,
      });

      toast({ title: "Password updated successfully", variant: "success" });
      // Reset pwd form
      setPwdData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (err: any) {
      toast({
        title: err.response?.data?.message || "Failed to change password",
        variant: "destructive",
      });
    } finally {
      setPwdLoading(false);
    }
  };

  if (!user) return null;

  const initials = `${user.firstName?.charAt(0) || ""}${user.lastName?.charAt(0) || ""}`;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <PageHeader
        title="Personal Profile"
        description="Manage your account profile settings, name displays, and security password keys."
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left avatar card */}
        <div className="md:col-span-1">
          <Card className="border border-slate-800 bg-slate-950/40 backdrop-blur-md shadow-glass text-center p-6">
            <div className="flex flex-col items-center space-y-4">
              <div className="h-16 w-16 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 border-2 border-slate-800 text-white flex items-center justify-center text-lg font-bold shadow-glass-glow">
                {initials}
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-200">{user.firstName} {user.lastName}</h3>
                <span className="inline-flex items-center px-2 py-0.5 mt-1 rounded text-[9px] font-semibold bg-slate-900 border border-slate-850 text-blue-400">
                  {user.role?.name || "EMPLOYEE"}
                </span>
              </div>
              <div className="w-full text-[11px] text-slate-450 border-t border-slate-900 pt-4 space-y-2 text-left">
                <div>
                  <span className="text-slate-550 block font-medium">EMAIL</span>
                  <span className="text-slate-300 font-semibold">{user.email}</span>
                </div>
                <div>
                  <span className="text-slate-550 block font-medium">DEPARTMENT</span>
                  <span className="text-slate-300 font-semibold">{user.department?.name || "No Department Assigned"}</span>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Right profile forms */}
        <div className="md:col-span-2 space-y-6">
          {/* Edit Profile Form */}
          <Card className="border border-slate-800 bg-slate-950/40 backdrop-blur-md shadow-glass">
            <CardHeader>
              <CardTitle className="text-white text-sm font-semibold">Account Info</CardTitle>
              <CardDescription>Update your registry names</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleProfileSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="firstName">First name</Label>
                    <Input
                      id="firstName"
                      value={profileData.firstName}
                      onChange={handleProfileChange}
                      disabled={profileLoading}
                      className="bg-slate-900/40 border-slate-800 text-slate-100"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="lastName">Last name</Label>
                    <Input
                      id="lastName"
                      value={profileData.lastName}
                      onChange={handleProfileChange}
                      disabled={profileLoading}
                      className="bg-slate-900/40 border-slate-800 text-slate-100"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <Button type="submit" disabled={profileLoading} className="shadow-glass-glow text-xs font-semibold h-8.5">
                    {profileLoading ? "Saving..." : "Save Changes"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Change Password Form */}
          <Card className="border border-slate-800 bg-slate-950/40 backdrop-blur-md shadow-glass">
            <CardHeader>
              <CardTitle className="text-white text-sm font-semibold flex items-center">
                <Key className="h-4 w-4 mr-1.5 text-blue-400" />
                Change Password
              </CardTitle>
              <CardDescription>Secure your session using active credentials</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handlePwdSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="currentPassword">Current Password</Label>
                  <Input
                    id="currentPassword"
                    type="password"
                    placeholder="••••••••"
                    value={pwdData.currentPassword}
                    onChange={handlePwdChange}
                    disabled={pwdLoading}
                    className="bg-slate-900/40 border-slate-800 text-slate-100"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="newPassword">New Password</Label>
                    <Input
                      id="newPassword"
                      type="password"
                      placeholder="••••••••"
                      value={pwdData.newPassword}
                      onChange={handlePwdChange}
                      disabled={pwdLoading}
                      className="bg-slate-900/40 border-slate-800 text-slate-100"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="confirmPassword">Confirm Password</Label>
                    <Input
                      id="confirmPassword"
                      type="password"
                      placeholder="••••••••"
                      value={pwdData.confirmPassword}
                      onChange={handlePwdChange}
                      disabled={pwdLoading}
                      className="bg-slate-900/40 border-slate-800 text-slate-100"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <Button type="submit" disabled={pwdLoading} className="shadow-glass-glow text-xs font-semibold h-8.5">
                    {pwdLoading ? "Saving password..." : "Update Password"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
