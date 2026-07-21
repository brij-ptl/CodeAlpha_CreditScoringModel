'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import {
  TrendingUp,
  TrendingDown,
  Shield,
  Percent,
  Heart,
  ArrowRight,
  CreditCard,
  BarChart3,
  Bot,
  SlidersHorizontal,
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import api from '@/lib/api';
import type { DashboardData, HealthIndex } from '@/types';
import { formatCurrency, formatPct } from '@/lib/utils';
import ScoreDial from '@/components/credit/ScoreDial';

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.5, ease: "easeOut" as const },
  }),
};

// Premium colors
const cGold = '#C8A96B';
const cNavy = '#0F4C81';
const cSteel = '#9FB3C8';
const cDeepNavy = '#071A34';

const quickActions = [
  { href: '/dashboard/credit', label: 'Check Score', icon: CreditCard, color: cGold },
  { href: '/dashboard/analytics', label: 'Analytics', icon: BarChart3, color: cNavy },
  { href: '/dashboard/assistant', label: 'AI Coach', icon: Bot, color: cDeepNavy },
  { href: '/dashboard/simulator', label: 'Simulator', icon: SlidersHorizontal, color: cSteel },
];

export default function DashboardOverview() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [health, setHealth] = useState<HealthIndex | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [dashData, healthData] = await Promise.all([
          api.analytics.dashboard(),
          api.analytics.healthIndex(),
        ]);
        setData(dashData);
        setHealth(healthData);
      } catch {
        // User may not have profile yet
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="w-8 h-8 border-2 border-[var(--color-gold)] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const hasProfile = !!data?.profile;
  const hasScore = !!data?.credit_score?.score;

  return (
    <div className="space-y-8 max-w-7xl mx-auto font-sans">
      {/* Welcome */}
      <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={0}>
        <h1 className="text-3xl font-bold tracking-tight text-[var(--color-deep-navy)]">Overview</h1>
        <p className="text-sm text-slate-500 mt-1 font-medium">Your financial portfolio at a glance</p>
      </motion.div>

      {/* Prompt to set up profile if not done */}
      {!hasProfile && (
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          custom={1}
          className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex items-start gap-5"
        >
          <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center flex-shrink-0 border border-slate-100 shadow-inner">
            <Shield size={24} className="text-[var(--color-gold)]" />
          </div>
          <div className="flex-1">
            <h3 className="font-bold text-lg text-[var(--color-deep-navy)] mb-1">Complete your financial profile</h3>
            <p className="text-sm text-slate-500 mb-5 leading-relaxed max-w-2xl">
              Add your financial details to activate your Private Banking analytics, AI-powered credit score, and personalized insights.
            </p>
            <Link
              href="/dashboard/settings"
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-[var(--color-deep-navy)] text-white text-sm font-semibold rounded-lg hover:bg-[var(--color-navy-light)] transition-all shadow-md"
            >
              Set Up Profile
              <ArrowRight size={16} />
            </Link>
          </div>
        </motion.div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {[
          {
            label: 'Credit Score',
            value: hasScore ? data!.credit_score.score!.toString() : '—',
            sub: hasScore ? data!.credit_score.risk_category! : 'Run analysis',
            icon: Shield,
            color: hasScore ? cGold : '#94A3B8',
            trend: hasScore ? 'up' : null,
          },
          {
            label: 'Approval Probability',
            value: hasScore ? formatPct(data!.credit_score.approval_probability! * 100) : '—',
            sub: 'Loan approval odds',
            icon: Percent,
            color: cNavy,
            trend: hasScore ? 'up' : null,
          },
          {
            label: 'Health Index',
            value: health ? health.health_index.toFixed(0) : '—',
            sub: 'Overall financial health',
            icon: Heart,
            color: cDeepNavy,
            trend: health && health.health_index > 60 ? 'up' : 'down',
          },
          {
            label: 'Risk Level',
            value: hasScore ? formatPct(data!.credit_score.risk_percentage!) : '—',
            sub: 'Portfolio risk',
            icon: TrendingDown,
            color: cSteel,
            trend: hasScore ? 'down' : null,
          },
        ].map((card, i) => (
          <motion.div
            key={card.label}
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            custom={i + 2}
            className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-[0_8px_24px_rgba(7,26,52,0.06)] hover:border-[rgba(200,169,107,0.3)] transition-all group"
          >
            <div className="flex items-center justify-between mb-4">
              <div
                className="w-12 h-12 rounded-full flex items-center justify-center border border-slate-100 shadow-inner group-hover:scale-105 transition-transform"
                style={{ backgroundColor: `${card.color}08` }}
              >
                <card.icon size={22} style={{ color: card.color }} />
              </div>
              {card.trend && (
                <div className={`flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-md ${card.trend === 'up' ? 'text-[var(--color-gold)] bg-[var(--color-gold)]/10' : 'text-slate-500 bg-slate-100'}`}>
                  {card.trend === 'up' ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                </div>
              )}
            </div>
            <p className="text-3xl font-bold tracking-tight text-[var(--color-deep-navy)]">{card.value}</p>
            <p className="text-xs text-slate-500 mt-1.5 font-medium uppercase tracking-wider">{card.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Main content grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Score history chart */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          custom={6}
          className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-bold text-lg text-[var(--color-deep-navy)]">Score History</h3>
              <p className="text-sm text-slate-500 mt-0.5">Credit score trends over time</p>
            </div>
          </div>

          {data?.score_history && data.score_history.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={data.score_history} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--color-gold)" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="var(--color-gold)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="date"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748B', fontSize: 11, fontWeight: 500 }}
                  dy={10}
                />
                <YAxis
                  domain={[300, 900]}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748B', fontSize: 11, fontWeight: 500 }}
                />
                <Tooltip
                  contentStyle={{
                    background: '#fff',
                    border: '1px solid #e2e8f0',
                    borderRadius: 12,
                    fontSize: 13,
                    fontWeight: 600,
                    color: 'var(--color-deep-navy)',
                    boxShadow: '0 10px 25px rgba(7,26,52,0.1)'
                  }}
                  itemStyle={{ color: 'var(--color-gold)' }}
                />
                <Area
                  type="monotone"
                  dataKey="score"
                  stroke="var(--color-gold)"
                  strokeWidth={3}
                  fill="url(#scoreGrad)"
                  activeDot={{ r: 6, fill: '#fff', stroke: 'var(--color-gold)', strokeWidth: 3 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[260px] flex items-center justify-center text-sm text-slate-400 font-medium bg-slate-50 rounded-xl border border-dashed border-slate-200">
              No score history yet. Run a credit analysis to start tracking.
            </div>
          )}
        </motion.div>

        {/* Score dial (compact) */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          custom={7}
          className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col items-center justify-center relative overflow-hidden"
        >
          {/* Subtle background graphic */}
          <div className="absolute top-0 right-0 p-4 opacity-5">
            <Shield size={120} />
          </div>

          <h3 className="font-bold text-lg text-[var(--color-deep-navy)] self-start w-full mb-6 relative z-10">Current Score</h3>

          <div className="relative z-10 flex-1 flex flex-col items-center justify-center">
            {hasScore ? (
              <ScoreDial score={data!.credit_score.score!} size={220} showCategory={true} />
            ) : (
              <div className="text-center space-y-5">
                <div className="w-20 h-20 rounded-full bg-slate-50 border border-slate-100 shadow-inner flex items-center justify-center mx-auto">
                  <CreditCard size={32} className="text-slate-400" />
                </div>
                <div>
                  <p className="text-base font-bold text-[var(--color-deep-navy)]">No Score Yet</p>
                  <p className="text-sm text-slate-500 mt-1 max-w-[200px]">Complete your profile to generate your first score.</p>
                </div>
                <Link
                  href="/dashboard/credit"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[var(--color-gold)] rounded-lg hover:bg-[#B8955A] transition-all shadow-md"
                >
                  Run Analysis <ArrowRight size={16} />
                </Link>
              </div>
            )}
          </div>
        </motion.div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={8} className="lg:col-span-1">
          <h3 className="font-bold text-lg text-[var(--color-deep-navy)] mb-4">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-4">
            {quickActions.map((action) => (
              <Link
                key={action.href}
                href={action.href}
                className="bg-white border border-slate-200 p-5 rounded-2xl text-center shadow-sm hover:shadow-md hover:border-[rgba(200,169,107,0.3)] transition-all group flex flex-col items-center justify-center h-32"
              >
                <div
                  className="w-12 h-12 rounded-full flex items-center justify-center mb-3 shadow-inner group-hover:scale-110 transition-transform duration-300"
                  style={{ backgroundColor: `${action.color}10`, color: action.color }}
                >
                  <action.icon size={22} />
                </div>
                <p className="text-sm font-bold text-[var(--color-deep-navy)]">{action.label}</p>
              </Link>
            ))}
          </div>
        </motion.div>

        {/* Financial snapshot */}
        <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={9} className="lg:col-span-2">
          <h3 className="font-bold text-lg text-[var(--color-deep-navy)] mb-4">Financial Snapshot</h3>
          {hasProfile ? (
            <div className="grid sm:grid-cols-3 gap-4 h-[128px]">
              {[
                { label: 'Monthly Income', value: formatCurrency(data!.profile!.monthly_income), color: cDeepNavy },
                { label: 'Total Debt', value: formatCurrency(data!.profile!.debt), color: cNavy },
                { label: 'Savings', value: formatCurrency(data!.profile!.savings), color: cGold },
              ].map((item) => (
                <div key={item.label} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col justify-center relative overflow-hidden group hover:border-[rgba(200,169,107,0.3)] transition-colors">
                  <div className="absolute -right-4 -bottom-4 w-20 h-20 rounded-full opacity-5 group-hover:scale-150 transition-transform duration-700" style={{ backgroundColor: item.color }} />
                  <p className="text-xs text-slate-500 font-medium uppercase tracking-wider mb-2 relative z-10">{item.label}</p>
                  <p className="text-2xl font-bold relative z-10" style={{ color: item.color }}>{item.value}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="h-[128px] bg-white border border-slate-200 rounded-2xl flex items-center justify-center shadow-sm">
              <p className="text-sm text-slate-500 font-medium">Profile data unavailable</p>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
