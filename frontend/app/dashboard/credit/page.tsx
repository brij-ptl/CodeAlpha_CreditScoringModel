'use client';

import { useState, useCallback, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { RefreshCw, TrendingUp, TrendingDown, Info, ArrowRight, Bot } from 'lucide-react';
import api from '@/lib/api';
import { useStore } from '@/lib/store';
import { riskColor, formatPct } from '@/lib/utils';
import ScoreDial from '@/components/credit/ScoreDial';
import Link from 'next/link';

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
const cMutedRed = '#D97777';

export default function CreditScorePage() {
  const { prediction, setPrediction, profile, setProfile } = useStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [profileChecked, setProfileChecked] = useState(false);

  const runAnalysis = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const pred = await api.credit.predict();
      setPrediction(pred);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to run analysis';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [setPrediction]);

  // Load latest on mount
  useEffect(() => {
    void api.credit.getProfile()
      .then(setProfile)
      .catch(() => undefined)
      .finally(() => setProfileChecked(true));

    (async () => {
      try {
        const pred = await api.credit.latest();
        setPrediction(pred);
      } catch {
        // No predictions yet
      }
    })();
  }, [setPrediction, setProfile]);

  const hasNoProfile = profileChecked && !profile;

  // Feature importance for chart
  const featureData = prediction
    ? Object.entries(prediction.feature_importance)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 10)
        .map(([name, value]) => ({ name, value: Math.round(value * 100) }))
    : [];

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-sans">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[var(--color-deep-navy)]">Credit Score</h1>
          <p className="text-sm text-slate-500 mt-1 font-medium">AI-powered credit analysis with explainability</p>
        </div>
        <button
          onClick={runAnalysis}
          disabled={loading}
          className="inline-flex items-center gap-2 px-6 py-2.5 bg-[var(--color-deep-navy)] text-white text-sm font-semibold rounded-lg hover:bg-[var(--color-navy-light)] transition-all shadow-md disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          {loading ? 'Analyzing...' : 'Run Analysis'}
        </button>
      </div>

      {error && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="px-4 py-3 rounded-lg bg-red-50 border border-red-100 text-red-600 text-sm font-medium shadow-sm"
        >
          {error}. <Link href="/dashboard/settings" className="underline hover:text-red-800">Set up your profile first.</Link>
        </motion.div>
      )}

      {!prediction && !error && (
        <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={0} className="bg-white border border-slate-200 rounded-2xl p-12 shadow-sm text-center">
          <div className="w-20 h-20 rounded-full bg-slate-50 border border-slate-100 shadow-inner flex items-center justify-center mx-auto mb-6">
            <Info size={32} className="text-slate-400" />
          </div>
          <h3 className="text-xl font-bold text-[var(--color-deep-navy)] mb-2">No credit analysis yet</h3>
          <p className="text-sm text-slate-500 mb-8 max-w-md mx-auto leading-relaxed">
            {hasNoProfile
              ? 'Complete your financial profile first, then run your credit analysis to unlock Private Banking insights.'
              : 'Click "Run Analysis" to generate your AI-powered credit score and institutional report.'}
          </p>
          {hasNoProfile ? (
            <Link
              href="/dashboard/settings"
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-[var(--color-gold)] text-white text-sm font-semibold rounded-lg hover:bg-[#B8955A] transition-all shadow-md"
            >
              Set Up Profile <ArrowRight size={16} />
            </Link>
          ) : (
            <button
              onClick={runAnalysis}
              disabled={loading}
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-[var(--color-gold)] text-white text-sm font-semibold rounded-lg hover:bg-[#B8955A] transition-all shadow-md"
            >
              Run Analysis <ArrowRight size={16} />
            </button>
          )}
        </motion.div>
      )}

      {prediction && (
        <>
          {/* Score + Stats row */}
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Score Dial */}
            <motion.div
              initial="hidden"
              animate="visible"
              variants={fadeUp}
              custom={1}
              className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm flex flex-col items-center justify-center hover:border-[rgba(200,169,107,0.3)] transition-all"
            >
              <ScoreDial score={prediction.predicted_score} size={240} showCategory={false} />
              <div className="text-center mt-6">
                <p className="text-xl font-bold" style={{ color: riskColor(prediction.risk_category) }}>{prediction.risk_category}</p>
                <p className="text-xs text-slate-400 mt-1 font-medium uppercase tracking-wider">
                  Model: {prediction.model_used}
                </p>
              </div>
            </motion.div>

            {/* Stats cards */}
            <motion.div
              initial="hidden"
              animate="visible"
              variants={fadeUp}
              custom={2}
              className="lg:col-span-2 grid sm:grid-cols-2 gap-4"
            >
              {[
                {
                  label: 'Risk Category',
                  value: prediction.risk_category,
                  color: riskColor(prediction.risk_category) === '#10B981' ? cGold : riskColor(prediction.risk_category),
                },
                {
                  label: 'Approval Probability',
                  value: formatPct(prediction.approval_probability * 100),
                  color: cNavy,
                },
                {
                  label: 'Risk Percentage',
                  value: formatPct(prediction.risk_percentage),
                  color: cMutedRed,
                },
                {
                  label: 'Credit Score',
                  value: prediction.predicted_score.toString(),
                  color: cDeepNavy,
                },
              ].map((item) => (
                <div key={item.label} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col justify-center">
                  <p className="text-xs text-slate-500 mb-2 font-medium uppercase tracking-wider">{item.label}</p>
                  <p className="text-3xl font-bold tracking-tight" style={{ color: item.color }}>
                    {item.value}
                  </p>
                </div>
              ))}
            </motion.div>
          </div>

          {/* SHAP Explanation */}
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Positive factors */}
            <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={3} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-8 h-8 rounded-full bg-[#0F4C81]/10 flex items-center justify-center">
                  <TrendingUp size={16} className="text-[#0F4C81]" />
                </div>
                <h3 className="font-bold text-lg text-[var(--color-deep-navy)]">Positive Factors</h3>
              </div>
              {prediction.positive_factors.length > 0 ? (
                <div className="space-y-4">
                  {prediction.positive_factors.map((f, i) => (
                    <div key={i} className="flex items-center justify-between">
                      <span className="text-sm font-medium text-slate-600">{f.factor}</span>
                      <div className="flex items-center gap-3">
                        <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden shadow-inner">
                          <motion.div
                            className="h-full bg-[var(--color-navy)] rounded-full"
                            initial={{ width: 0 }}
                            animate={{ width: `${Math.min(f.impact, 100)}%` }}
                            transition={{ delay: 0.3 + i * 0.1, duration: 0.6 }}
                          />
                        </div>
                        <span className="text-xs font-bold text-[var(--color-navy)] w-12 text-right">
                          +{f.impact}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-500 bg-slate-50 p-4 rounded-lg border border-slate-100 text-center">No significant positive factors identified.</p>
              )}
            </motion.div>

            {/* Negative factors */}
            <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={4} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-8 h-8 rounded-full bg-[#B8955A]/10 flex items-center justify-center">
                  <TrendingDown size={16} className="text-[#B8955A]" />
                </div>
                <h3 className="font-bold text-lg text-[var(--color-deep-navy)]">Areas to Improve</h3>
              </div>
              {prediction.negative_factors.length > 0 ? (
                <div className="space-y-4">
                  {prediction.negative_factors.map((f, i) => (
                    <div key={i} className="flex items-center justify-between">
                      <span className="text-sm font-medium text-slate-600">{f.factor}</span>
                      <div className="flex items-center gap-3">
                        <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden shadow-inner">
                          <motion.div
                            className="h-full bg-[var(--color-gold-dark)] rounded-full"
                            initial={{ width: 0 }}
                            animate={{ width: `${Math.min(f.impact, 100)}%` }}
                            transition={{ delay: 0.3 + i * 0.1, duration: 0.6 }}
                          />
                        </div>
                        <span className="text-xs font-bold text-[var(--color-gold-dark)] w-12 text-right">
                          -{f.impact}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-500 bg-slate-50 p-4 rounded-lg border border-slate-100 text-center">No significant negative factors identified.</p>
              )}
            </motion.div>
          </div>

          {/* Feature Importance Chart */}
          <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={5} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <h3 className="font-bold text-lg text-[var(--color-deep-navy)] mb-1">Feature Importance</h3>
            <p className="text-sm text-slate-500 mb-8 font-medium">How each factor contributes to your institutional score</p>
            {featureData.length > 0 ? (
              <ResponsiveContainer width="100%" height={320}>
                <BarChart data={featureData} layout="vertical" margin={{ left: 140, top: 0, bottom: 0, right: 20 }}>
                  <XAxis type="number" axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 11, fontWeight: 500 }} />
                  <YAxis
                    type="category"
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#475569', fontSize: 12, fontWeight: 500 }}
                    width={130}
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
                    cursor={{ fill: '#f8fafc' }}
                    formatter={(value) => [`${value}%`, 'Importance']}
                  />
                  <Bar dataKey="value" radius={[0, 6, 6, 0]} maxBarSize={28}>
                    {featureData.map((_, i) => (
                      <Cell key={i} fill={i < 3 ? cNavy : i < 6 ? cGold : cSteel} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-sm text-slate-500 text-center p-8 bg-slate-50 rounded-xl border border-dashed border-slate-200">Feature importance data unavailable.</p>
            )}
          </motion.div>

          {/* Summary */}
          <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={6} className="bg-[var(--color-deep-navy)] border border-slate-200 rounded-2xl p-8 shadow-[0_12px_32px_rgba(7,26,52,0.15)] text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-[var(--color-gold)] opacity-10 rounded-full blur-3xl -mr-16 -mt-16" />
            <h3 className="font-bold text-xl mb-4 relative z-10 flex items-center gap-3">
              <Bot size={24} className="text-[var(--color-gold)]" />
              Institutional AI Summary
            </h3>
            <p className="text-sm text-slate-300 leading-relaxed max-w-4xl relative z-10 font-medium text-justify">{prediction.summary}</p>
          </motion.div>
        </>
      )}
    </div>
  );
}
