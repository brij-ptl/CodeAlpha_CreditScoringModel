'use client';

import { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  TrendingUp,
  TrendingDown,
  RotateCcw,
  Zap,
} from 'lucide-react';
import api from '@/lib/api';
import type { SimulationResult, PresetScenario, FinancialProfileResponse } from '@/types';
import { formatCurrency, riskColor } from '@/lib/utils';
import Link from 'next/link';

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.5, ease: "easeOut" as const },
  }),
};

interface SliderField {
  key: string;
  label: string;
  min: number;
  max: number;
  step: number;
  format: (v: number) => string;
}

const SLIDERS: SliderField[] = [
  { key: 'monthly_income', label: 'Monthly Income', min: 0, max: 500000, step: 5000, format: (v) => formatCurrency(v) },
  { key: 'debt', label: 'Total Debt', min: 0, max: 5000000, step: 10000, format: (v) => formatCurrency(v) },
  { key: 'savings', label: 'Savings', min: 0, max: 5000000, step: 10000, format: (v) => formatCurrency(v) },
  { key: 'credit_utilization', label: 'Credit Utilization (%)', min: 0, max: 100, step: 1, format: (v) => `${v}%` },
  { key: 'late_payments', label: 'Late Payments', min: 0, max: 30, step: 1, format: (v) => v.toString() },
  { key: 'existing_loans', label: 'Existing Loans', min: 0, max: 5000000, step: 10000, format: (v) => formatCurrency(v) },
];

export default function SimulatorPage() {
  const [profile, setProfile] = useState<FinancialProfileResponse | null>(null);
  const [values, setValues] = useState<Record<string, number>>({});
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [presets, setPresets] = useState<PresetScenario[]>([]);
  const [simulating, setSimulating] = useState(false);
  const [loading, setLoading] = useState(true);

  // Load profile
  useEffect(() => {
    (async () => {
      try {
        const [prof, presetRes] = await Promise.all([
          api.credit.getProfile(),
          api.simulator.presets().catch(() => ({ scenarios: [] })),
        ]);
        setProfile(prof);
        setValues({
          monthly_income: prof.monthly_income,
          debt: prof.debt,
          savings: prof.savings,
          credit_utilization: prof.credit_utilization,
          late_payments: prof.late_payments,
          existing_loans: prof.existing_loans,
        });
        setPresets(presetRes.scenarios);
      } catch {
        // No profile
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleSliderChange = (key: string, value: number) => {
    setValues((prev) => ({ ...prev, [key]: value }));
  };

  const resetValues = () => {
    if (!profile) return;
    setValues({
      monthly_income: profile.monthly_income,
      debt: profile.debt,
      savings: profile.savings,
      credit_utilization: profile.credit_utilization,
      late_payments: profile.late_payments,
      existing_loans: profile.existing_loans,
    });
    setResult(null);
  };

  const simulate = useCallback(async () => {
    if (!profile) return;
    setSimulating(true);
    try {
      const modifications: Record<string, number> = {};
      for (const [key, val] of Object.entries(values)) {
        const profileVal = (profile as unknown as Record<string, number>)[key];
        if (val !== profileVal) {
          modifications[key] = val;
        }
      }
      if (Object.keys(modifications).length === 0) {
        setResult(null);
        setSimulating(false);
        return;
      }
      const res = await api.simulator.predict(modifications);
      setResult(res);
    } catch {
      // Error
    } finally {
      setSimulating(false);
    }
  }, [values, profile]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="w-8 h-8 border-2 border-[var(--color-gold)] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="max-w-lg mx-auto text-center py-24 bg-white border border-slate-200 rounded-2xl shadow-sm mt-12 px-8">
        <div className="w-20 h-20 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center mx-auto mb-6 shadow-inner">
          <Zap size={32} className="text-slate-400" />
        </div>
        <h2 className="text-2xl font-bold text-[var(--color-deep-navy)] mb-3">Financial Profile Required</h2>
        <p className="text-sm text-slate-500 mb-8 leading-relaxed">
          Set up your private banking profile first to unlock the Institutional What-If Simulator and forecast your creditworthiness.
        </p>
        <Link
          href="/dashboard/settings"
          className="inline-flex items-center gap-2 px-6 py-3 bg-[var(--color-deep-navy)] text-white text-sm font-semibold rounded-lg shadow-md hover:bg-[var(--color-navy-light)] transition-all"
        >
          Set Up Profile <ArrowRight size={16} />
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-sans">
      <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={0}>
        <h1 className="text-3xl font-bold tracking-tight text-[var(--color-deep-navy)]">What-If Simulator</h1>
        <p className="text-sm text-slate-500 mt-1 font-medium">
          Adjust your financial parameters and forecast institutional credit score changes
        </p>
      </motion.div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Sliders */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          custom={1}
          className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-8 shadow-sm space-y-8"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <h3 className="font-bold text-lg text-[var(--color-deep-navy)]">Adjust Parameters</h3>
            <button
              onClick={resetValues}
              className="flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-[var(--color-deep-navy)] transition-colors px-3 py-1.5 bg-slate-50 rounded-lg hover:bg-slate-100"
            >
              <RotateCcw size={14} />
              Reset
            </button>
          </div>

          <div className="space-y-6">
            {SLIDERS.map((slider) => {
              const current = values[slider.key] ?? 0;
              const original = (profile as unknown as Record<string, number>)[slider.key] ?? 0;
              const changed = current !== original;

              return (
                <div key={slider.key}>
                  <div className="flex items-center justify-between mb-3">
                    <label className="text-sm font-bold text-slate-700">{slider.label}</label>
                    <span className={`text-sm font-bold ${changed ? 'text-[var(--color-navy)]' : 'text-slate-900'}`}>
                      {slider.format(current)}
                      {changed && (
                        <span className="text-xs font-medium text-slate-500 ml-2">
                          (was {slider.format(original)})
                        </span>
                      )}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={slider.min}
                    max={slider.max}
                    step={slider.step}
                    value={current}
                    onChange={(e) => handleSliderChange(slider.key, parseFloat(e.target.value))}
                    className="w-full h-2 bg-slate-200 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-[var(--color-gold)] [&::-webkit-slider-thumb]:shadow-md [&::-webkit-slider-thumb]:cursor-pointer hover:[&::-webkit-slider-thumb]:scale-110 [&::-webkit-slider-thumb]:transition-transform focus:outline-none"
                  />
                </div>
              );
            })}
          </div>

          <button
            onClick={simulate}
            disabled={simulating}
            className="w-full py-3.5 bg-[var(--color-deep-navy)] text-white font-semibold rounded-xl shadow-md hover:bg-[var(--color-navy-light)] transition-all disabled:opacity-50 flex items-center justify-center gap-2 mt-4"
          >
            {simulating ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <Zap size={18} />
                Run Simulation Forecast
              </>
            )}
          </button>
        </motion.div>

        {/* Result panel */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          custom={2}
          className="space-y-4"
        >
          {result ? (
            <>
              {/* Before / After */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-2">Current Profile Score</p>
                <div className="flex items-baseline gap-3">
                  <p className="text-4xl font-bold" style={{ color: riskColor(result.current.risk_category) }}>
                    {result.current.score}
                  </p>
                  <p className="text-sm font-semibold" style={{ color: riskColor(result.current.risk_category) }}>
                    {result.current.risk_category}
                  </p>
                </div>
              </div>

              <div className="bg-[var(--color-deep-navy)] border border-slate-200 rounded-2xl p-6 shadow-md relative overflow-hidden">
                <div className="absolute -right-10 -bottom-10 w-32 h-32 bg-[var(--color-gold)] opacity-20 rounded-full blur-2xl" />
                <p className="text-xs text-slate-300 font-bold uppercase tracking-wider mb-2 relative z-10">Forecasted Score</p>
                <div className="flex items-baseline gap-3 relative z-10">
                  <p className="text-4xl font-bold text-white">
                    {result.simulated.score}
                  </p>
                  <p className="text-sm font-semibold text-[var(--color-gold)]">
                    {result.simulated.risk_category}
                  </p>
                </div>
              </div>

              {/* Delta */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex items-center justify-between">
                <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Score Impact</p>
                <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
                  {result.deltas.score >= 0 ? (
                    <TrendingUp size={20} className="text-[#0F4C81]" />
                  ) : (
                    <TrendingDown size={20} className="text-[#D97777]" />
                  )}
                  <span
                    className={`text-xl font-bold ${
                      result.deltas.score >= 0 ? 'text-[#0F4C81]' : 'text-[#D97777]'
                    }`}
                  >
                    {result.deltas.score >= 0 ? '+' : ''}{result.deltas.score} points
                  </span>
                </div>
              </div>

              {/* Approval change */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-4">Approval Odds Shift</p>
                <div className="flex items-center justify-between">
                  <span className="text-lg font-bold text-slate-600 bg-slate-50 px-4 py-2 rounded-xl border border-slate-100">{(result.current.approval_probability * 100).toFixed(1)}%</span>
                  <div className="flex-1 border-t-2 border-dashed border-slate-200 mx-4 relative">
                    <ArrowRight size={18} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-slate-300 bg-white px-1" />
                  </div>
                  <span className="text-lg font-bold text-white bg-[var(--color-navy)] px-4 py-2 rounded-xl shadow-sm">
                    {(result.simulated.approval_probability * 100).toFixed(1)}%
                  </span>
                </div>
              </div>
            </>
          ) : (
            <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center shadow-sm h-full flex flex-col items-center justify-center">
              <div className="w-16 h-16 rounded-full bg-slate-50 flex items-center justify-center mb-4 border border-slate-100 shadow-inner">
                <Zap size={28} className="text-[var(--color-gold)] opacity-50" />
              </div>
              <p className="text-sm font-medium text-slate-500 max-w-[200px] leading-relaxed">
                Adjust parameters and run the forecast to see impact on your profile.
              </p>
            </div>
          )}
        </motion.div>
      </div>

      {/* Preset Scenarios */}
      {presets.length > 0 && (
        <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={3} className="mt-8">
          <h3 className="font-bold text-lg text-[var(--color-deep-navy)] mb-4">Institutional Preset Scenarios</h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {presets.map((scenario) => (
              <div key={scenario.name} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:border-[rgba(200,169,107,0.4)] hover:shadow-md transition-all group">
                <h4 className="font-bold text-[var(--color-deep-navy)] mb-1">{scenario.name}</h4>
                <p className="text-xs font-medium text-slate-500 mb-5 line-clamp-2">{scenario.description}</p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
                    <span className="text-sm font-bold text-slate-600">
                      {scenario.result.current.score}
                    </span>
                    <ArrowRight size={14} className="text-slate-400" />
                    <span className="text-sm font-bold" style={{ color: riskColor(scenario.result.simulated.risk_category) === '#10B981' ? 'var(--color-navy)' : riskColor(scenario.result.simulated.risk_category) }}>
                      {scenario.result.simulated.score}
                    </span>
                  </div>
                  <span
                    className={`text-xs font-bold px-2.5 py-1 rounded-md ${
                      scenario.result.deltas.score >= 0 ? 'bg-[#0F4C81]/10 text-[#0F4C81]' : 'bg-[#D97777]/10 text-[#D97777]'
                    }`}
                  >
                    {scenario.result.deltas.score >= 0 ? '+' : ''}
                    {scenario.result.deltas.score}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}
