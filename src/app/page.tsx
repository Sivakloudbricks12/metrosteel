"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { 
  Building2, 
  Lock, 
  Mail, 
  Eye, 
  EyeOff, 
  ArrowRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuthStore } from "@/store/authStore";
import { useRouter } from "next/navigation";
import { UserRole } from "@/types/auth";

const MOCK_CREDENTIALS: Record<string, UserRole> = {
  "admin@metrocrm.com": "ADMIN",
  "super@metrocrm.com": "SUPER_ADMIN",
  "sales@metrocrm.com": "SALES_MANAGER",
  "acc@metrocrm.com": "ACCOUNTANT",
  "prod@metrocrm.com": "PRODUCTION_MANAGER",
  "store@metrocrm.com": "STORE_MANAGER",
  "delivery@metrocrm.com": "DELIVERY_MANAGER",
};

export default function LoginPage() {
  const router = useRouter();
  const { login, isLoading, isAuthenticated } = useAuthStore();
  
  const [email, setEmail] = useState("admin@metrocrm.com");
  const [password, setPassword] = useState("password123");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const [isMounted, setIsMounted] = useState(false);

  React.useEffect(() => {
    setIsMounted(true);
  }, []);

  React.useEffect(() => {
    if (isMounted && isAuthenticated) {
      router.push("/dashboard");
    }
  }, [isMounted, isAuthenticated, router]);

  if (!isMounted) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-[#F8FAFC]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 border-4 border-primary-700 border-t-transparent rounded-full animate-spin" />
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.25em] animate-pulse">Loading Metro CRM...</p>
        </div>
      </div>
    );
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    
    if (!email || !password) {
      setError("Please fill in all fields");
      return;
    }

    // Infer role from email
    const inferredRole = MOCK_CREDENTIALS[email as keyof typeof MOCK_CREDENTIALS] || "VIEWER";

    try {
      await login(email, inferredRole);
      router.push("/dashboard");
    } catch (err) {
      setError("Invalid credentials");
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center relative overflow-visible bg-[#F8FAFC] px-4 py-10 sm:py-8">
      {/* Animated Background Orbs */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <motion.div 
          animate={{ 
            x: [0, 100, 0], 
            y: [0, 50, 0],
            scale: [1, 1.2, 1]
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute -top-[10%] -left-[10%] w-[60%] h-[60%] rounded-full bg-primary-400/10 blur-[120px]" 
        />
        <motion.div 
          animate={{ 
            x: [0, -80, 0], 
            y: [0, 100, 0],
            scale: [1, 1.1, 1]
          }}
          transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
          className="absolute -bottom-[10%] -right-[10%] w-[50%] h-[50%] rounded-full bg-secondary-400/10 blur-[120px]" 
        />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[1080px]">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
          className="grid min-h-[calc(100vh-3rem)] gap-6 lg:grid-cols-[1.05fr_0.95fr] items-center"
        >
          <motion.div
            initial={{ opacity: 0, x: -18 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1, duration: 0.6, ease: "easeOut" }}
            className="relative overflow-hidden rounded-[28px] border border-white bg-white/95 p-8 shadow-2xl shadow-slate-900/10"
          >
            <div className="absolute -left-10 top-8 h-36 w-36 rounded-full bg-primary-100 blur-3xl" />
            <div className="absolute -right-10 bottom-8 h-48 w-48 rounded-full bg-secondary-100/80 blur-3xl" />

            <div className="relative z-10 flex h-full flex-col justify-center gap-8">
              <div className="flex items-center gap-3">
                <div className="grid h-14 w-14 place-items-center rounded-3xl bg-primary-700 text-white shadow-lg shadow-primary-700/20">
                  <Building2 className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.28em] text-primary-800">Metro Fabricators</p>
                  <p className="text-sm text-slate-500">Fabrication CRM</p>
                </div>
              </div>

              <div>
                <h1 className="text-4xl font-black tracking-tight text-slate-950 sm:text-5xl">Fabrication workflows, simplified.</h1>
                <p className="mt-4 max-w-[28rem] text-base leading-8 text-slate-600">One central system for leads, negotiations, clients and production operations.</p>
              </div>

              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <span className="mt-1 h-2.5 w-2.5 rounded-full bg-primary-600" />
                  <p className="text-base text-slate-700">Visible lead-to-client pipeline with negotiation control.</p>
                </div>
                <div className="flex items-start gap-3">
                  <span className="mt-1 h-2.5 w-2.5 rounded-full bg-secondary-600" />
                  <p className="text-base text-slate-700">Production, inventory and delivery insights together.</p>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15, duration: 0.6, ease: "easeOut" }}
            className="overflow-hidden rounded-[32px] border border-white bg-white shadow-[0_40px_80px_rgba(15,23,42,0.08)]"
          >
            <div className="rounded-t-[32px] bg-gradient-to-r from-primary-700 via-primary-600 to-secondary-500 p-8 text-white">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary-100/90">Secure login</p>
                <h2 className="mt-4 text-3xl font-extrabold tracking-tight">Sign in to MetroCRM</h2>
                <p className="mt-3 text-sm text-primary-100/85">Access your fabrication dashboard with secure access.</p>
              </div>
            </div>

            <div className="p-8 sm:p-10">
              {error && (
                <div className="mb-6 rounded-2xl bg-rose-50 p-4 text-sm font-semibold text-rose-700 shadow-sm">
                  {error}
                </div>
              )}

              <form onSubmit={handleLogin} className="space-y-5">
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.25, duration: 0.45 }}
                  className="space-y-4"
                >
                  <Input
                    label="Email address"
                    type="email"
                    placeholder="name@metrocrm.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    icon={<Mail className="h-4 w-4" />}
                    required
                  />
                  <div className="relative">
                    <Input
                      label="Password"
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      icon={<Lock className="h-4 w-4" />}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-[38px] text-slate-400 hover:text-slate-600 transition-colors"
                    >
                      {showPassword ? <Eye size={18} /> : <EyeOff size={18} />}
                    </button>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3, duration: 0.45 }}
                  className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <label className="flex items-center gap-2 text-sm text-slate-600">
                    <input type="checkbox" className="rounded border-slate-300 text-primary-600 focus:ring-primary-500" />
                    Remember me
                  </label>
                  <button type="button" className="text-sm font-semibold text-primary-600 hover:text-primary-700">
                    Forgot password?
                  </button>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.35, duration: 0.45 }}
                >
                  <Button
                    type="submit"
                    className="w-full h-12 rounded-xl bg-primary-700 text-base font-bold text-white shadow-lg shadow-primary-700/20 transition duration-200 hover:-translate-y-0.5 hover:shadow-primary-700/30"
                    disabled={isLoading}
                  >
                    {isLoading ? "Signing in..." : "Sign In"}
                    {!isLoading && <ArrowRight size={18} />}
                  </Button>
                </motion.div>
              </form>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
