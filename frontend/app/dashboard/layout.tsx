'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '@/lib/store';
import {
  LayoutDashboard,
  CreditCard,
  BarChart3,
  Bot,
  SlidersHorizontal,
  Settings,
  LogOut,
  Bell,
  ChevronLeft,
  Menu,
} from 'lucide-react';

const navItems = [
  { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { href: '/dashboard/credit', label: 'Credit Score', icon: CreditCard },
  { href: '/dashboard/analytics', label: 'Analytics', icon: BarChart3 },
  { href: '/dashboard/assistant', label: 'AI Coach', icon: Bot },
  { href: '/dashboard/simulator', label: 'Simulator', icon: SlidersHorizontal },
  { href: '/dashboard/settings', label: 'Settings', icon: Settings },
];

function BrandMark() {
  return (
    <div className="w-8 h-8 rounded-lg bg-[var(--color-gold)] flex items-center justify-center shadow-md">
      <div className="w-3.5 h-3.5 rounded-sm bg-[var(--color-deep-navy)]" />
    </div>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isAuthenticated, sidebarCollapsed, toggleSidebar, logout, loadUser } = useStore();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const showFullNav = !sidebarCollapsed || mobileNavOpen;

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
    if (!user) {
      loadUser();
    }
  }, [isAuthenticated, user, loadUser, router]);

  if (!isAuthenticated) return null;

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  return (
    <div className="min-h-screen bg-[var(--color-platinum)] flex font-sans">
      {mobileNavOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setMobileNavOpen(false)}
          className="fixed inset-0 z-30 bg-[rgba(7,26,52,0.45)] md:hidden"
        />
      )}
      {/* ───────── Sidebar ───────── */}
      <motion.aside
        className={`fixed top-0 left-0 bottom-0 z-40 flex flex-col w-[260px] border-r border-slate-200 bg-[var(--color-deep-navy)] shadow-[4px_0_24px_rgba(7,26,52,0.05)] transition-all duration-300 ${
          mobileNavOpen ? 'translate-x-0' : '-translate-x-full'
        } md:translate-x-0 ${sidebarCollapsed ? 'md:w-[72px]' : 'md:w-[260px]'}`}
        initial={false}
      >
        {/* Logo row */}
        <div className={`flex items-center h-[72px] px-4 border-b border-white/10 ${showFullNav ? 'justify-between' : 'justify-center'}`}>
          {showFullNav && (
            <Link href="/dashboard" className="flex items-center gap-3">
              <BrandMark />
              <div className="flex flex-col">
                <span className="text-lg font-bold text-white tracking-tight leading-tight">FinSphere</span>
                <span className="text-[10px] text-[var(--color-gold)] tracking-wide uppercase">Intelligent Credit</span>
              </div>
            </Link>
          )}
          {!showFullNav && (
             <BrandMark />
          )}
          {showFullNav && (
            <button
              onClick={() => mobileNavOpen ? setMobileNavOpen(false) : toggleSidebar()}
              aria-label="Collapse navigation"
              className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-all"
            >
              <ChevronLeft size={18} />
            </button>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 py-6 px-3 space-y-2 overflow-y-auto">
          {sidebarCollapsed && !mobileNavOpen && (
            <button
              onClick={toggleSidebar}
              className="w-full h-10 mb-4 flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-all"
            >
              <Menu size={20} />
            </button>
          )}
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileNavOpen(false)}
                className={`group relative flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium transition-all duration-300 ${
                  isActive
                    ? 'bg-gradient-to-r from-[rgba(200,169,107,0.15)] to-transparent text-white'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                } ${showFullNav ? '' : 'justify-center'}`}
                title={showFullNav ? undefined : item.label}
              >
                {isActive && (
                  <motion.div layoutId="sidebar-active" className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-[var(--color-gold)] rounded-r-full" />
                )}
                <item.icon size={20} className={`flex-shrink-0 transition-colors ${isActive ? 'text-[var(--color-gold)]' : 'text-slate-400 group-hover:text-slate-300'}`} />
                {showFullNav && <span>{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* User / Logout */}
        <div className="p-4 border-t border-white/10">
          <button
            onClick={handleLogout}
            className={`flex items-center gap-3 w-full px-3 py-3 rounded-xl text-sm font-medium text-slate-400 hover:text-red-400 hover:bg-white/5 transition-all ${showFullNav ? '' : 'justify-center'}`}
            title={showFullNav ? undefined : 'Sign Out'}
          >
            <LogOut size={18} />
            {showFullNav && <span>Sign Out</span>}
          </button>
        </div>
      </motion.aside>

      {/* ───────── Main Content ───────── */}
      <div className={`flex-1 flex flex-col transition-all duration-300 ml-0 ${sidebarCollapsed ? 'md:ml-[72px]' : 'md:ml-[260px]'}`}>
        {/* Topbar */}
        <header className="sticky top-0 z-30 h-[72px] flex items-center justify-between px-4 sm:px-8 border-b border-slate-200 bg-[rgba(248,250,252,0.85)] backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Open navigation"
              onClick={() => setMobileNavOpen(true)}
              className="md:hidden p-2 -ml-2 rounded-lg text-slate-600 hover:text-[var(--color-deep-navy)] hover:bg-slate-100"
            >
              <Menu size={20} />
            </button>
            <h2 className="text-xl font-bold text-[var(--color-deep-navy)] tracking-tight">
              {navItems.find((n) => n.href === pathname)?.label || 'Dashboard'}
            </h2>
          </div>

          <div className="flex items-center gap-3 sm:gap-6">
            {/* Notifications bell */}
            <button className="relative p-2 rounded-full text-slate-500 hover:text-[var(--color-deep-navy)] hover:bg-slate-100 transition-all">
              <Bell size={20} />
              <span className="absolute top-1.5 right-2 w-2 h-2 bg-[var(--color-gold)] rounded-full border-2 border-white" />
            </button>

            {/* Avatar */}
            <div className="flex items-center gap-3 pl-6 border-l border-slate-200">
              <div className="w-10 h-10 rounded-full bg-[var(--color-deep-navy)] flex items-center justify-center text-sm font-bold text-white shadow-md">
                {user?.full_name?.charAt(0)?.toUpperCase() || 'U'}
              </div>
              {!sidebarCollapsed && (
                <div className="hidden sm:block">
                  <p className="text-sm font-bold text-[var(--color-deep-navy)] leading-tight">{user?.full_name || 'User'}</p>
                  <p className="text-xs text-slate-500 leading-tight font-medium mt-0.5">{user?.email || ''}</p>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-4 sm:p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={pathname}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
