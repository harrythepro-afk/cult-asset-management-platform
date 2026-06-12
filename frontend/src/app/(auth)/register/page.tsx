"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import { AlertCircle } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuth();
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const { firstName, lastName, email, password, confirmPassword } = formData;

    if (!firstName.trim() || !lastName.trim() || !email.trim() || !password || !confirmPassword) {
      setError("Please fill in all fields.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);
    try {
      await register({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        password,
      });

      toast({
        title: "Registration Successful!",
        description: "Welcome to Cult Assets. Your account is active.",
        variant: "success",
      });
      router.push("/dashboard");
    } catch (err: any) {
      console.error(err);
      setError(
        err.response?.data?.message || "Failed to create account. Email may already be in use."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="border border-slate-800 bg-slate-950/40 backdrop-blur-md shadow-2xl rounded-2xl overflow-hidden max-w-md w-full">
      <CardHeader className="space-y-1.5 pb-6 border-b border-slate-900/60 text-center">
        <CardTitle className="text-2xl font-bold tracking-tight text-white">Create Account</CardTitle>
        <CardDescription className="text-slate-400 text-sm">
          Register to request hardware, log issues, and manage profile stats
        </CardDescription>
      </CardHeader>
      
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="flex items-start space-x-2 text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 p-3.5 rounded-lg">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <p className="leading-relaxed">{error}</p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="firstName">First name</Label>
              <Input
                id="firstName"
                type="text"
                placeholder="John"
                value={formData.firstName}
                onChange={handleChange}
                disabled={loading}
                className="bg-slate-900/40 border-slate-800 text-slate-100 text-sm h-10"
              />
            </div>
            
            <div className="space-y-1.5">
              <Label htmlFor="lastName">Last name</Label>
              <Input
                id="lastName"
                type="text"
                placeholder="Doe"
                value={formData.lastName}
                onChange={handleChange}
                disabled={loading}
                className="bg-slate-900/40 border-slate-800 text-slate-100 text-sm h-10"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="email">Email address</Label>
            <Input
              id="email"
              type="email"
              placeholder="name@company.com"
              value={formData.email}
              onChange={handleChange}
              disabled={loading}
              className="bg-slate-900/40 border-slate-800 text-slate-100 text-sm h-10 focus:border-blue-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••"
                value={formData.password}
                onChange={handleChange}
                disabled={loading}
                className="bg-slate-900/40 border-slate-800 text-slate-100 text-sm h-10"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="confirmPassword">Confirm</Label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="••••••"
                value={formData.confirmPassword}
                onChange={handleChange}
                disabled={loading}
                className="bg-slate-900/40 border-slate-800 text-slate-100 text-sm h-10"
              />
            </div>
          </div>

          <Button type="submit" disabled={loading} className="w-full h-10 text-sm font-semibold shadow-glass-glow mt-2">
            {loading ? (
              <div className="flex items-center justify-center space-x-2">
                <div className="h-4 w-4 animate-spin rounded-full border border-white border-t-transparent" />
                <span>Creating Account...</span>
              </div>
            ) : (
              "Register"
            )}
          </Button>
        </form>
      </CardContent>
      
      <CardFooter className="flex flex-col space-y-4 bg-slate-950/20 border-t border-slate-900/60 p-6 text-center">
        <p className="text-xs text-slate-500 font-medium">
          Already have an account?{" "}
          <Link href="/login" className="text-blue-400 hover:text-blue-300 font-semibold underline underline-offset-4 transition-colors">
            Sign In here
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
}
