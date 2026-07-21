'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AreaChart, Area,
  PieChart, Pie, Cell,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  XAxis, YAxis, Tooltip, ResponsiveContainer,
} from 'recharts';
import api from '@/lib/api';
import type { TrendData, SpendingData, HealthIndex, DashboardData } from '@/types';
import { formatCurrency } from '@/lib/utils';

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.5, ease: "easeOut" as const },
  }),
};

// Luxury Palette for Charts
const CHART_COLORS = ['#071A34', '#0F4C81', '#C8A96B', '#9FB3C8', '#B8955A', '#475569'];
const cGold = '#C8A96B';
const cNavy = '#0F4C81';
const cDeepNavy = '#071A34';
const cMutedRed = '#D97777';

const tooltipStyle = {
  background: '#fff',
  border: '1px solid #e2e8f0',
  borderRadius: 12,
  fontSize: 13,
  fontWeight: 600,
  color: 'var(--color-deep-navy)',
  boxShadow: '0 10px 25px rgba(7,26,52,0.1)'
};

export default function AnalyticsPage() {
  const [trends, setTrends] = useState<TrendData | null>(null);
  const [spending, setSpending] = useState<SpendingData | null>(null);
  const [health, setHealth] = useState<HealthIndex | null>(null);
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [t, s, h, d] = await Promise.all([
          api.analytics.trends(),
          api.analytics.spending(),
          api.analytics.healthIndex(),
          api.analytics.dashboard(),
        ]);
        setTrends(t);
        setSpending(s);
        setHealth(h);
        setDashboard(d);
      } catch {
        // Handle gracefully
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

  // Radar chart data from health components
  const radarData = health?.components
    ? [
        { metric: 'Savings', value: health.components.savings_ratio },
        { metric: 'Debt Mgmt', value: health.components.debt_ratio },
        { metric: 'Utilization', value: health.components.utilization_score },
        { metric: 'Payments', value: health.components.payment_score },
        { metric: 'Expenses', value: health.components.expense_ratio },
      ]
    : [];

  // Income/Expense summary from profile
  const profileCards = dashboard?.profile
    ? [
        { label: 'Monthly Income', value: formatCurrency(dashboard.profile.monthly_income), color: cDeepNavy },
        { label: 'Monthly Expenses', value: formatCurrency(dashboard.profile.monthly_expenses), color: cMutedRed },
        { label: 'Total Savings', value: formatCurrency(dashboard.profile.savings), color: cGold },
        { label: 'Investments', value: formatCurrency(dashboard.profile.investments), color: cNavy },
        { label: 'Total Debt', value: formatCurrency(dashboard.profile.debt), color: cMutedRed },
        { label: 'Credit Util.', value: `${dashboard.profile.credit_utilization}%`, color: cDeepNavy },
      ]
    : [];

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-sans">
      <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={0}>
        <h1 className="text-3xl font-bold tracking-tight text-[var(--color-deep-navy)]">Financial Analytics</h1>
        <p className="text-sm text-slate-500 mt-1 font-medium">Comprehensive insights into your financial health</p>
      </motion.div>

      {/* Overview cards */}
      {profileCards.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {profileCards.map((card, i) => (
            <motion.div
              key={card.label}
              initial="hidden"
              animate="visible"
              variants={fadeUp}
              custom={i + 1}
              className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:border-[rgba(200,169,107,0.3)] transition-colors"
            >
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1.5">{card.label}</p>
              <p className="text-lg font-bold" style={{ color: card.color }}>{card.value}</p>
            </motion.div>
          ))}
        </div>
      )}

      {/* Charts grid */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Income vs Expenses Trend */}
        <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={7} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <h3 className="font-bold text-lg text-[var(--color-deep-navy)] mb-1">Income vs Expenses</h3>
          <p className="text-xs text-slate-500 mb-6 font-medium">6-month trend</p>
          {trends?.trends && trends.trends.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={trends.trends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={cNavy} stopOpacity={0.15} />
                    <stop offset="100%" stopColor={cNavy} stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={cMutedRed} stopOpacity={0.15} />
                    <stop offset="100%" stopColor={cMutedRed} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 11, fontWeight: 500 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 11, fontWeight: 500 }} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ stroke: '#e2e8f0', strokeWidth: 1, strokeDasharray: '4 4' }} />
                <Area type="monotone" dataKey="income" stroke={cNavy} strokeWidth={3} fill="url(#incomeGrad)" activeDot={{ r: 5, fill: '#fff', stroke: cNavy, strokeWidth: 2 }} />
                <Area type="monotone" dataKey="expenses" stroke={cMutedRed} strokeWidth={3} fill="url(#expenseGrad)" activeDot={{ r: 5, fill: '#fff', stroke: cMutedRed, strokeWidth: 2 }} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[280px] flex items-center justify-center text-sm text-slate-400 font-medium bg-slate-50 rounded-xl border border-dashed border-slate-200">
              No trend data available. Add transactions to see trends.
            </div>
          )}
        </motion.div>

        {/* Spending Breakdown */}
        <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={8} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <h3 className="font-bold text-lg text-[var(--color-deep-navy)] mb-1">Spending Breakdown</h3>
          <p className="text-xs text-slate-500 mb-6 font-medium">Last 90 days by category</p>
          {spending?.spending_breakdown && spending.spending_breakdown.length > 0 ? (
            <div className="flex items-center gap-6">
              <ResponsiveContainer width="50%" height={240}>
                <PieChart>
                  <Pie
                    data={spending.spending_breakdown}
                    dataKey="amount"
                    nameKey="category"
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={95}
                    strokeWidth={2}
                    stroke="#fff"
                    paddingAngle={2}
                  >
                    {spending.spending_breakdown.map((_, i) => (
                      <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} formatter={(value) => formatCurrency(Number(value))} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex-1 space-y-3">
                {spending.spending_breakdown.slice(0, 5).map((item, i) => (
                  <div key={item.category} className="flex items-center justify-between group">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-3 h-3 rounded-full shadow-sm group-hover:scale-125 transition-transform"
                        style={{ backgroundColor: CHART_COLORS[i % CHART_COLORS.length] }}
                      />
                      <span className="text-xs font-semibold text-slate-600">{item.category}</span>
                    </div>
                    <span className="text-xs font-bold text-[var(--color-deep-navy)]">{formatCurrency(item.amount)}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="h-[240px] flex items-center justify-center text-sm text-slate-400 font-medium bg-slate-50 rounded-xl border border-dashed border-slate-200">
              No spending data available yet.
            </div>
          )}
        </motion.div>

        {/* Health Index Radar */}
        <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={9} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-1">
            <h3 className="font-bold text-lg text-[var(--color-deep-navy)]">Financial Health Index</h3>
            {health && (
              <span className="text-3xl font-bold text-[var(--color-gold)]">{health.health_index.toFixed(0)}</span>
            )}
          </div>
          <p className="text-xs text-slate-500 mb-6 font-medium">Score out of 100 across 5 dimensions</p>
          {radarData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <RadarChart data={radarData} margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                <PolarGrid stroke="#e2e8f0" strokeDasharray="3 3" />
                <PolarAngleAxis dataKey="metric" tick={{ fill: '#475569', fontSize: 11, fontWeight: 600 }} />
                <PolarRadiusAxis tick={false} axisLine={false} domain={[0, 100]} />
                <Radar
                  name="Health"
                  dataKey="value"
                  stroke={cGold}
                  fill={cGold}
                  fillOpacity={0.25}
                  strokeWidth={2}
                />
                <Tooltip contentStyle={tooltipStyle} />
              </RadarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[280px] flex items-center justify-center text-sm text-slate-400 font-medium bg-slate-50 rounded-xl border border-dashed border-slate-200">
              Complete your profile to see health metrics.
            </div>
          )}
        </motion.div>

        {/* Score History */}
        <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={10} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <h3 className="font-bold text-lg text-[var(--color-deep-navy)] mb-1">Credit Score Trend</h3>
          <p className="text-xs text-slate-500 mb-6 font-medium">Historical score progression</p>
          {dashboard?.score_history && dashboard.score_history.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={dashboard.score_history} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="scoreGradAn" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={cDeepNavy} stopOpacity={0.15} />
                    <stop offset="100%" stopColor={cDeepNavy} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 11, fontWeight: 500 }} dy={10} />
                <YAxis domain={[300, 900]} axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 11, fontWeight: 500 }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Area type="monotone" dataKey="score" stroke={cDeepNavy} strokeWidth={3} fill="url(#scoreGradAn)" activeDot={{ r: 5, fill: '#fff', stroke: cDeepNavy, strokeWidth: 2 }} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[280px] flex items-center justify-center text-sm text-slate-400 font-medium bg-slate-50 rounded-xl border border-dashed border-slate-200">
              Run credit analyses to build your score history.
            </div>
          )}
        </motion.div>
      </div>

      {/* Active Loans */}
      {dashboard?.active_loans && dashboard.active_loans.length > 0 && (
        <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={11} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <h3 className="font-bold text-lg text-[var(--color-deep-navy)] mb-6">Active Institutional Loans</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-slate-500 font-bold uppercase tracking-wider border-b border-slate-200">
                  <th className="pb-4 pl-4">Type</th>
                  <th className="pb-4">Principal</th>
                  <th className="pb-4">EMI</th>
                  <th className="pb-4">Rate</th>
                  <th className="pb-4 pr-4">Status</th>
                </tr>
              </thead>
              <tbody>
                {dashboard.active_loans.map((loan) => (
                  <tr key={loan.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                    <td className="py-4 pl-4 font-semibold text-[var(--color-deep-navy)]">{loan.type}</td>
                    <td className="py-4 text-slate-600 font-medium">{formatCurrency(loan.principal)}</td>
                    <td className="py-4 text-slate-600 font-medium">{formatCurrency(loan.emi)}</td>
                    <td className="py-4 text-slate-600 font-medium">{loan.interest_rate}%</td>
                    <td className="py-4 pr-4">
                      <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#0F4C81]/10 text-[#0F4C81] border border-[#0F4C81]/20">
                        {loan.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}
    </div>
  );
}
