/* ==========================================================================
   FINSPHERE — Utility Helpers
   ========================================================================== */

import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/** Merge Tailwind classes safely */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Format currency with ₹ symbol */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

/** Format percentage */
export function formatPct(value: number, decimals = 1): string {
  return `${value.toFixed(decimals)}%`;
}

/** Format large numbers (1.2K, 3.4M, etc.) */
export function formatCompact(num: number): string {
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`;
  return num.toFixed(0);
}

/** Get risk category color */
export function riskColor(category: string): string {
  const colors: Record<string, string> = {
    'Excellent': '#10B981',
    'Good': '#34D399',
    'Fair': '#D4AF37',
    'Risky': '#F59E0B',
    'High Risk': '#EF4444',
  };
  return colors[category] || '#6B7280';
}

/** Calculate score percentage (300-900 range mapped to 0-100) */
export function scoreToPercent(score: number): number {
  return Math.max(0, Math.min(100, ((score - 300) / 600) * 100));
}

/** Get relative time string */
export function timeAgo(dateStr: string): string {
  const now = Date.now();
  const date = new Date(dateStr).getTime();
  const diff = now - date;

  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 30) return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString('en-IN', {
    month: 'short',
    day: 'numeric',
  });
}
