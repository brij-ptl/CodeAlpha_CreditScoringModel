'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Save, Check, AlertCircle, User, Lock, CreditCard } from 'lucide-react';
import api, { ApiError } from '@/lib/api';
import { useStore } from '@/lib/store';
import type { FinancialProfileRequest } from '@/types';

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.5, ease: "easeOut" as const },
  }),
};

const inputClass =
  'w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-slate-800 font-medium placeholder:text-slate-400 focus:outline-none focus:border-[#0F4C81] focus:ring-1 focus:ring-[#0F4C81]/20 transition-all text-sm shadow-sm hover:border-slate-300';

export default function SettingsPage() {
  const { user, setProfile: storeSetProfile, setUser } = useStore();
  const [activeTab, setActiveTab] = useState<'profile' | 'account' | 'password'>('profile');

  // ─── Financial Profile State ───────────────────────────────────────────────
  const [profileData, setProfileData] = useState<FinancialProfileRequest>({
    age: 30,
    occupation: '',
    employment_status: 'employed',
    monthly_income: 50000,
    monthly_expenses: 25000,
    savings: 100000,
    investments: 50000,
    existing_loans: 0,
    debt: 0,
    loan_amount: 0,
    credit_utilization: 30,
    payment_history_score: 70,
    late_payments: 0,
    credit_history_length: 36,
  });
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState(false);
  const [profileError, setProfileError] = useState('');

  // ─── Account State ─────────────────────────────────────────────────────────
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [accountLoading, setAccountLoading] = useState(false);
  const [accountSuccess, setAccountSuccess] = useState(false);
  const [accountError, setAccountError] = useState('');

  // ─── Password State ────────────────────────────────────────────────────────
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passLoading, setPassLoading] = useState(false);
  const [passSuccess, setPassSuccess] = useState(false);
  const [passError, setPassError] = useState('');

  // Load existing profile
  useEffect(() => {
    (async () => {
      try {
        const existing = await api.credit.getProfile();
        setProfileData({
          age: existing.age,
          occupation: existing.occupation || '',
          employment_status: existing.employment_status as FinancialProfileRequest['employment_status'],
          monthly_income: existing.monthly_income,
          monthly_expenses: existing.monthly_expenses,
          savings: existing.savings,
          investments: existing.investments,
          existing_loans: existing.existing_loans,
          debt: existing.debt,
          loan_amount: existing.loan_amount || 0,
          credit_utilization: existing.credit_utilization,
          payment_history_score: existing.payment_history_score,
          late_payments: existing.late_payments,
          credit_history_length: existing.credit_history_length,
        });
        storeSetProfile(existing);
      } catch {
        // No profile yet — that's fine
      }
    })();
  }, [storeSetProfile]);

  const handleProfileChange = (key: keyof FinancialProfileRequest, value: string | number) => {
    setProfileData((prev) => ({ ...prev, [key]: value }));
  };

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileLoading(true);
    setProfileError('');
    setProfileSuccess(false);
    try {
      const saved = await api.credit.saveProfile(profileData);
      storeSetProfile(saved);
      setProfileSuccess(true);
      setTimeout(() => setProfileSuccess(false), 3000);
    } catch (err) {
      setProfileError(err instanceof ApiError ? err.detail : 'Failed to save profile');
    } finally {
      setProfileLoading(false);
    }
  };

  const saveAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setAccountLoading(true);
    setAccountError('');
    setAccountSuccess(false);
    try {
      const updatedUser = await api.auth.update({
        full_name: fullName || user?.full_name,
        phone: phone || user?.phone || undefined,
      });
      setUser(updatedUser);
      setAccountSuccess(true);
      setTimeout(() => setAccountSuccess(false), 3000);
    } catch (err) {
      setAccountError(err instanceof ApiError ? err.detail : 'Failed to update account details');
    } finally {
      setAccountLoading(false);
    }
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassLoading(true);
    setPassError('');
    setPassSuccess(false);
    try {
      await api.auth.changePassword({ current_password: currentPassword, new_password: newPassword });
      setPassSuccess(true);
      setCurrentPassword('');
      setNewPassword('');
      setTimeout(() => setPassSuccess(false), 3000);
    } catch (err) {
      setPassError(err instanceof ApiError ? err.detail : 'Failed to change password');
    } finally {
      setPassLoading(false);
    }
  };

  const tabs = [
    { key: 'profile' as const, label: 'Financial Profile', icon: CreditCard },
    { key: 'account' as const, label: 'Account', icon: User },
    { key: 'password' as const, label: 'Security', icon: Lock },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6 font-sans">
      <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={0}>
        <h1 className="text-3xl font-bold tracking-tight text-[var(--color-deep-navy)]">Settings</h1>
        <p className="text-sm text-slate-500 mt-1 font-medium">Manage your private banking profile and account preferences</p>
      </motion.div>

      {/* Tabs */}
      <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={1} className="flex gap-2 p-1 bg-slate-50 border border-slate-200 rounded-xl inline-flex">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-bold transition-all ${
              activeTab === tab.key
                ? 'bg-white text-[var(--color-navy)] shadow-sm border border-slate-200'
                : 'text-slate-500 hover:text-[var(--color-deep-navy)] hover:bg-slate-100 border border-transparent'
            }`}
          >
            <tab.icon size={16} />
            {tab.label}
          </button>
        ))}
      </motion.div>

      {/* Financial Profile Tab */}
      {activeTab === 'profile' && (
        <motion.form
          onSubmit={saveProfile}
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          custom={2}
          className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm space-y-8"
        >
          <div className="border-b border-slate-100 pb-5">
            <h3 className="font-bold text-lg text-[var(--color-deep-navy)] mb-1">Financial Profile</h3>
            <p className="text-sm text-slate-500 font-medium">This data powers your institutional credit score predictions and AI coaching</p>
          </div>

          {profileError && (
            <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-red-50 border border-red-100 text-red-600 text-sm font-medium">
              <AlertCircle size={16} />
              {profileError}
            </div>
          )}

          <div className="grid sm:grid-cols-2 gap-6">
            {/* Age */}
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Age</label>
              <input type="number" min={18} max={100} value={profileData.age} onChange={(e) => handleProfileChange('age', parseInt(e.target.value) || 18)} className={inputClass} />
            </div>

            {/* Occupation */}
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Occupation</label>
              <input type="text" value={profileData.occupation || ''} onChange={(e) => handleProfileChange('occupation', e.target.value)} placeholder="e.g. Managing Director" className={inputClass} />
            </div>

            {/* Employment Status */}
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Employment Status</label>
              <select value={profileData.employment_status} onChange={(e) => handleProfileChange('employment_status', e.target.value)} className={inputClass}>
                <option value="employed">Employed</option>
                <option value="self-employed">Self-Employed</option>
                <option value="unemployed">Unemployed</option>
                <option value="retired">Retired</option>
              </select>
            </div>

            {/* Monthly Income */}
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Monthly Income (₹)</label>
              <input type="number" min={0} value={profileData.monthly_income} onChange={(e) => handleProfileChange('monthly_income', parseFloat(e.target.value) || 0)} className={inputClass} />
            </div>

            {/* Monthly Expenses */}
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Monthly Expenses (₹)</label>
              <input type="number" min={0} value={profileData.monthly_expenses} onChange={(e) => handleProfileChange('monthly_expenses', parseFloat(e.target.value) || 0)} className={inputClass} />
            </div>

            {/* Savings */}
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Savings (₹)</label>
              <input type="number" min={0} value={profileData.savings} onChange={(e) => handleProfileChange('savings', parseFloat(e.target.value) || 0)} className={inputClass} />
            </div>

            {/* Investments */}
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Investments (₹)</label>
              <input type="number" min={0} value={profileData.investments} onChange={(e) => handleProfileChange('investments', parseFloat(e.target.value) || 0)} className={inputClass} />
            </div>

            {/* Existing Loans */}
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Existing Loans (₹)</label>
              <input type="number" min={0} value={profileData.existing_loans} onChange={(e) => handleProfileChange('existing_loans', parseFloat(e.target.value) || 0)} className={inputClass} />
            </div>

            {/* Debt */}
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Total Debt (₹)</label>
              <input type="number" min={0} value={profileData.debt} onChange={(e) => handleProfileChange('debt', parseFloat(e.target.value) || 0)} className={inputClass} />
            </div>

            {/* Loan Amount */}
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Target Loan Amount (₹)</label>
              <input type="number" min={0} value={profileData.loan_amount || 0} onChange={(e) => handleProfileChange('loan_amount', parseFloat(e.target.value) || 0)} className={inputClass} />
            </div>

            {/* Credit Utilization */}
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Credit Utilization (%)</label>
              <input type="number" min={0} max={100} value={profileData.credit_utilization} onChange={(e) => handleProfileChange('credit_utilization', parseFloat(e.target.value) || 0)} className={inputClass} />
            </div>

            {/* Payment History */}
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Payment History Score (0–100)</label>
              <input type="number" min={0} max={100} value={profileData.payment_history_score} onChange={(e) => handleProfileChange('payment_history_score', parseInt(e.target.value) || 0)} className={inputClass} />
            </div>

            {/* Late Payments */}
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Number of Late Payments</label>
              <input type="number" min={0} value={profileData.late_payments} onChange={(e) => handleProfileChange('late_payments', parseInt(e.target.value) || 0)} className={inputClass} />
            </div>

            {/* Credit History Length */}
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Credit History Length (months)</label>
              <input type="number" min={0} value={profileData.credit_history_length} onChange={(e) => handleProfileChange('credit_history_length', parseInt(e.target.value) || 0)} className={inputClass} />
            </div>
          </div>

          <div className="pt-4 flex justify-end">
            <button
              type="submit"
              disabled={profileLoading}
              className="inline-flex items-center gap-2 px-8 py-3 bg-[var(--color-gold)] text-white text-sm font-bold rounded-xl shadow-md hover:bg-[#B8955A] hover:shadow-lg hover:-translate-y-0.5 transition-all disabled:opacity-50"
            >
              {profileLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : profileSuccess ? (
                <Check size={18} />
              ) : (
                <Save size={18} />
              )}
              {profileSuccess ? 'Saved Successfully' : 'Save Profile Details'}
            </button>
          </div>
        </motion.form>
      )}

      {/* Account Tab */}
      {activeTab === 'account' && (
        <motion.form
          onSubmit={saveAccount}
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          custom={2}
          className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm space-y-8"
        >
          <div className="border-b border-slate-100 pb-5">
            <h3 className="font-bold text-lg text-[var(--color-deep-navy)] mb-1">Account Details</h3>
            <p className="text-sm text-slate-500 font-medium">Update your personal banking information</p>
          </div>

          {accountError && (
            <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-red-50 border border-red-100 text-red-600 text-sm font-medium">
              <AlertCircle size={16} />
              {accountError}
            </div>
          )}

          <div className="grid sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Full Name</label>
              <input type="text" value={fullName || user?.full_name || ''} onChange={(e) => setFullName(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Phone Number</label>
              <input type="text" value={phone || user?.phone || ''} onChange={(e) => setPhone(e.target.value)} placeholder="+91 XXXXXXXXXX" className={inputClass} />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Email Address</label>
              <input type="email" value={user?.email || ''} disabled className={`${inputClass} bg-slate-50 text-slate-500 border-slate-200 cursor-not-allowed`} />
              <p className="text-xs text-slate-400 mt-2">Email address cannot be changed. Please contact concierge for assistance.</p>
            </div>
          </div>

          <div className="pt-4 flex justify-end">
            <button
              type="submit"
              disabled={accountLoading}
              className="inline-flex items-center gap-2 px-8 py-3 bg-[var(--color-gold)] text-white text-sm font-bold rounded-xl shadow-md hover:bg-[#B8955A] hover:shadow-lg hover:-translate-y-0.5 transition-all disabled:opacity-50"
            >
              {accountSuccess ? <Check size={18} /> : <Save size={18} />}
              {accountSuccess ? 'Updated Successfully' : 'Save Changes'}
            </button>
          </div>
        </motion.form>
      )}

      {/* Password Tab */}
      {activeTab === 'password' && (
        <motion.form
          onSubmit={changePassword}
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          custom={2}
          className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm space-y-8"
        >
          <div className="border-b border-slate-100 pb-5">
            <h3 className="font-bold text-lg text-[var(--color-deep-navy)] mb-1">Security Settings</h3>
            <p className="text-sm text-slate-500 font-medium">Manage your password and account security</p>
          </div>

          {passError && (
            <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-red-50 border border-red-100 text-red-600 text-sm font-medium">
              <AlertCircle size={16} />
              {passError}
            </div>
          )}

          <div className="grid sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Current Password</label>
              <input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className={inputClass} required />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">New Password</label>
              <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className={inputClass} required minLength={8} />
            </div>
          </div>

          <div className="pt-4 flex justify-end">
            <button
              type="submit"
              disabled={passLoading}
              className="inline-flex items-center gap-2 px-8 py-3 bg-[var(--color-navy)] text-white text-sm font-bold rounded-xl shadow-md hover:bg-[var(--color-navy-light)] hover:shadow-lg hover:-translate-y-0.5 transition-all disabled:opacity-50"
            >
              {passSuccess ? <Check size={18} /> : <Lock size={18} />}
              {passSuccess ? 'Password Changed' : 'Update Password'}
            </button>
          </div>
        </motion.form>
      )}
    </div>
  );
}
