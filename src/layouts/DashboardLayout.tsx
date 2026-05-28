"use client";

import React, { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  LogOut,
  Menu,
  X,
  Search,
  Bell,
  Building2,
  User as UserIcon
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/authStore";
import { NAVIGATION_ITEMS } from "@/constants/navigation";
import { Button } from "@/components/ui/button";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout, isAuthenticated } = useAuthStore();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  React.useEffect(() => {
    setIsMounted(true);
  }, []);

  // Filter items based on user role
  const filteredNavItems = NAVIGATION_ITEMS.filter((item) =>
    user && item.roles.includes(user.role)
  );

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  React.useEffect(() => {
    if (isMounted && !isAuthenticated) {
      router.push("/");
    }
  }, [isMounted, isAuthenticated, router]);

  if (!isMounted || !isAuthenticated) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-[#F8FAFC] dark:bg-slate-950">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 border-4 border-primary-700 border-t-transparent rounded-full animate-spin" />
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.25em] animate-pulse">Loading Metro CRM...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-950 overflow-hidden">
      {/* Desktop Sidebar */}
      <motion.aside
        initial={false}
        animate={{
          width: isSidebarCollapsed ? 80 : 260,
        }}
        transition={{
          type: "spring",
          stiffness: 300,
          damping: 30
        }}
        className="hidden lg:flex flex-col bg-slate-950 border-r border-slate-900 z-30 relative"
      >
        {/* Sidebar Header */}
        <div className={cn(
          "h-16 flex items-center px-6 border-b border-slate-800/50",
          isSidebarCollapsed ? "justify-center px-0" : "justify-between"
        )}>
          {!isSidebarCollapsed && (
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 bg-gradient-to-br from-primary-500 to-secondary-600 rounded-lg flex items-center justify-center shadow-lg shadow-primary-500/20">
                <Building2 className="text-white h-4 w-4" />
              </div>
              <span className="font-black text-white tracking-tight">Metro CRM</span>
            </div>
          )}
          {isSidebarCollapsed && (
            <div className="h-8 w-8 bg-gradient-to-br from-primary-500 to-secondary-600 rounded-lg flex items-center justify-center shadow-lg shadow-primary-500/20">
              <Building2 className="text-white h-4 w-4" />
            </div>
          )}
        </div>

        {/* Sidebar Links */}
        <div className="flex-1 overflow-y-auto py-6 px-3 space-y-6 custom-scrollbar">
          {Object.entries(
            filteredNavItems.reduce((acc, item) => {
              const section = item.section || "General";
              if (!acc[section]) acc[section] = [];
              acc[section].push(item);
              return acc;
            }, {} as Record<string, typeof filteredNavItems>)
          ).map(([section, items]) => (
            <div key={section} className="space-y-1">
              {!isSidebarCollapsed && (
                <div className="px-3 mb-2 text-[10px] font-black uppercase tracking-widest text-slate-500">
                  {section}
                </div>
              )}
              {items.map((item) => {
                const isActive = pathname.startsWith(item.href);
                const Icon = item.icon;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-300 group",
                      isActive
                        ? "bg-gradient-to-r from-primary-600 to-secondary-600 text-white shadow-md shadow-primary-500/20"
                        : "text-slate-400 hover:bg-slate-800/50 hover:text-slate-100",
                      isSidebarCollapsed && "justify-center px-0"
                    )}
                  >
                    <Icon size={20} className={cn(isActive ? "text-white" : "text-slate-400 group-hover:text-slate-300")} />
                    {!isSidebarCollapsed && (
                      <span className={cn("text-sm tracking-wide", isActive ? "font-bold" : "font-semibold")}>{item.title}</span>
                    )}
                    {isSidebarCollapsed && (
                      <div className="absolute left-full ml-2 px-2 py-1 bg-slate-800 text-white text-[10px] rounded opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-50 whitespace-nowrap shadow-xl">
                        {item.title}
                      </div>
                    )}
                  </Link>
                );
              })}
            </div>
          ))}
        </div>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-slate-800/50 space-y-1">
          <button
            onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            className={cn(
              "flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-slate-400 hover:bg-slate-800/50 hover:text-slate-100 transition-all duration-200 group",
              isSidebarCollapsed && "justify-center px-0"
            )}
          >
            {isSidebarCollapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
            {!isSidebarCollapsed && <span className="text-sm font-semibold">Collapse Sidebar</span>}
          </button>

          <button
            onClick={handleLogout}
            className={cn(
              "flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-danger-400 hover:bg-danger-500/10 hover:text-danger-300 transition-all duration-200",
              isSidebarCollapsed && "justify-center px-0"
            )}
          >
            <LogOut size={20} />
            {!isSidebarCollapsed && <span className="text-sm font-semibold">Logout</span>}
          </button>
        </div>
      </motion.aside>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {isMobileSidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsMobileSidebarOpen(false)}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40 lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Mobile Sidebar Drawer */}
      <motion.aside
        initial={{ x: "-100%" }}
        animate={{ x: isMobileSidebarOpen ? 0 : "-100%" }}
        transition={{ type: "spring", damping: 25, stiffness: 200 }}
        className="fixed inset-y-0 left-0 w-72 bg-slate-950 z-50 lg:hidden shadow-2xl flex flex-col"
      >
        <div className="h-16 flex items-center justify-between px-6 border-b border-slate-800/50">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 bg-gradient-to-br from-primary-500 to-secondary-600 rounded-lg flex items-center justify-center shadow-lg shadow-primary-500/20">
              <Building2 className="text-white h-4 w-4" />
            </div>
            <span className="font-black text-white tracking-tight">Metro CRM</span>
          </div>
          <button onClick={() => setIsMobileSidebarOpen(false)} className="p-2 text-slate-400 hover:text-white">
            <X size={20} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto py-6 px-4 space-y-6">
          {Object.entries(
            filteredNavItems.reduce((acc, item) => {
              const section = item.section || "General";
              if (!acc[section]) acc[section] = [];
              acc[section].push(item);
              return acc;
            }, {} as Record<string, typeof filteredNavItems>)
          ).map(([section, items]) => (
            <div key={section} className="space-y-1">
              <div className="px-3 mb-2 text-[10px] font-black uppercase tracking-widest text-slate-500">
                {section}
              </div>
              {items.map((item) => {
                const isActive = pathname.startsWith(item.href);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsMobileSidebarOpen(false)}
                    className={cn(
                      "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300",
                      isActive
                        ? "bg-gradient-to-r from-primary-600 to-secondary-600 text-white shadow-md shadow-primary-500/20"
                        : "text-slate-400 hover:bg-slate-800/50 hover:text-slate-100"
                    )}
                  >
                    <Icon size={20} className={isActive ? "text-white" : "text-slate-400"} />
                    <span className={cn(isActive ? "font-bold" : "font-semibold")}>{item.title}</span>
                  </Link>
                );
              })}
            </div>
          ))}
        </div>
        <div className="p-6 border-t border-slate-800/50">
          <button onClick={handleLogout} className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-danger-400 hover:bg-danger-500/10 hover:text-danger-300 transition-all duration-200">
            <LogOut size={20} />
            <span className="font-semibold">Logout</span>
          </button>
        </div>
      </motion.aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 relative">
        {/* Top Navbar */}
        <header className="h-16 flex items-center justify-between px-4 lg:px-8 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-20">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsMobileSidebarOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-500 dark:text-slate-400"
            >
              <Menu size={20} />
            </button>
            <div className="hidden sm:flex items-center gap-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-1.5 w-64 lg:w-96 focus-within:ring-2 focus-within:ring-primary-500/20 transition-all">
              <Search size={16} className="text-slate-400" />
              <input
                type="text"
                placeholder="Search anything..."
                className="bg-transparent border-none outline-none text-sm w-full placeholder:text-slate-400 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 lg:gap-4">
            <Link
              href="/notification"
              className="
    relative
    inline-flex
    p-2
    text-slate-400
    hover:text-slate-900
    dark:hover:text-slate-100
    hover:bg-slate-50
    dark:hover:bg-slate-800
    rounded-xl
    transition-colors
  "
            >
              <Bell size={20} />

              <span className="absolute top-2 right-2.5 h-2 w-2 bg-red-500 rounded-full border-2 border-white dark:border-slate-900" />
            </Link>
            <button
              onClick={handleLogout}
              className="hidden sm:inline-flex items-center gap-2 px-3 py-2 rounded-2xl bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 transition-all font-semibold"
            >
              <LogOut size={16} />
              Logout
            </button>
            <div className="h-8 w-[1px] bg-slate-200 dark:bg-slate-700 mx-1 hidden sm:block" />

            <div className="flex items-center gap-3 pl-2">
              <div className="hidden md:flex flex-col items-end">
                <span className="text-sm font-bold text-slate-900 dark:text-slate-100 capitalize leading-none mb-1">
                  {user?.name}
                </span>
                <span className="text-[10px] font-bold text-primary-600 dark:text-primary-400 uppercase tracking-widest bg-primary-50 dark:bg-primary-900/20 px-2 py-0.5 rounded-full border border-primary-100 dark:border-primary-900/30">
                  {user?.role.replace("_", " ")}
                </span>
              </div>
              <div className="h-10 w-10 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 overflow-hidden shadow-sm">
                <img src={user?.avatar} alt={user?.name} className="h-full w-full object-cover" />
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-y-auto bg-[#F8FAFC] dark:bg-slate-950 custom-scrollbar">
          <div className="p-4 lg:p-8 max-w-[1600px] mx-auto">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
