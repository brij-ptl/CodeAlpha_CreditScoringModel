/* ==========================================================================
   FINSPHERE — Type Definitions
   Mirrors all Pydantic models from the FastAPI backend.
   ========================================================================== */

// ─── Authentication ──────────────────────────────────────────────────────────

export interface User {
  id: number;
  email: string;
  full_name: string;
  phone: string | null;
  is_active: boolean;
  created_at: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface SignupRequest {
  email: string;
  password: string;
  full_name: string;
  phone?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface UserUpdateRequest {
  full_name?: string;
  phone?: string;
}

export interface PasswordChangeRequest {
  current_password: string;
  new_password: string;
}

// ─── Financial Profile ───────────────────────────────────────────────────────

export interface FinancialProfileRequest {
  age: number;
  occupation?: string;
  employment_status: 'employed' | 'self-employed' | 'unemployed' | 'retired';
  monthly_income: number;
  monthly_expenses: number;
  savings: number;
  investments: number;
  existing_loans: number;
  debt: number;
  loan_amount?: number;
  credit_utilization: number;
  payment_history_score: number;
  late_payments: number;
  credit_history_length: number;
}

export interface FinancialProfileResponse extends FinancialProfileRequest {
  id: number;
  user_id: number;
  created_at: string;
  updated_at: string;
}

// ─── Credit Scoring ──────────────────────────────────────────────────────────

export interface Factor {
  factor: string;
  impact: number;
  value: number;
  raw_shap?: number;
}

export interface PredictionResponse {
  predicted_score: number;
  risk_category: string;
  approval_probability: number;
  risk_percentage: number;
  model_used: string;
  positive_factors: Factor[];
  negative_factors: Factor[];
  feature_importance: Record<string, number>;
  summary: string;
  created_at?: string;
}

export interface CreditHistoryItem {
  id: number;
  credit_score: number;
  risk_category: string;
  approval_probability: number;
  recorded_at: string;
}

// ─── Analytics ───────────────────────────────────────────────────────────────

export interface DashboardData {
  profile: {
    monthly_income: number;
    monthly_expenses: number;
    savings: number;
    debt: number;
    credit_utilization: number;
    investments: number;
  } | null;
  credit_score: {
    score: number | null;
    risk_category: string | null;
    approval_probability: number | null;
    risk_percentage: number | null;
  };
  score_history: Array<{
    score: number;
    category: string;
    date: string;
  }>;
  active_loans: Array<{
    id: number;
    type: string;
    principal: number;
    emi: number;
    status: string;
    interest_rate: number;
  }>;
  recent_transactions: Array<{
    id: number;
    type: string;
    amount: number;
    category: string;
    date: string;
  }>;
}

export interface TrendData {
  trends: Array<{
    month: string;
    income: number;
    expenses: number;
    savings: number;
  }>;
}

export interface SpendingData {
  spending_breakdown: Array<{
    category: string;
    amount: number;
  }>;
}

export interface LoanDistribution {
  loan_distribution: Array<{
    type: string;
    total: number;
    count: number;
    active: number;
  }>;
}

export interface HealthIndex {
  health_index: number;
  components: {
    savings_ratio: number;
    debt_ratio: number;
    utilization_score: number;
    payment_score: number;
    expense_ratio: number;
  };
}

// ─── Simulator ───────────────────────────────────────────────────────────────

export interface SimulationResult {
  current: {
    score: number;
    risk_category: string;
    approval_probability: number;
    risk_percentage: number;
  };
  simulated: {
    score: number;
    risk_category: string;
    approval_probability: number;
    risk_percentage: number;
  };
  deltas: {
    score: number;
    approval_probability: number;
    risk_percentage: number;
    risk_category_changed: boolean;
  };
  modifications_applied: Record<string, number>;
  explanation: {
    positive_factors: Factor[];
    negative_factors: Factor[];
    feature_importance: Record<string, number>;
    summary: string;
  };
}

export interface PresetScenario {
  name: string;
  description: string;
  result: SimulationResult;
}

// ─── AI Assistant ────────────────────────────────────────────────────────────

export interface ChatMessage {
  id?: number;
  role: 'user' | 'assistant';
  message: string;
  created_at?: string;
}

// ─── Notifications ───────────────────────────────────────────────────────────

export interface Notification {
  id: number;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'error';
  is_read: boolean;
  created_at: string;
}

// ─── Risk Categories ─────────────────────────────────────────────────────────

export type RiskCategory = 'Excellent' | 'Good' | 'Fair' | 'Risky' | 'High Risk';

export const RISK_COLORS: Record<string, string> = {
  'Excellent': '#10B981',
  'Good': '#34D399',
  'Fair': '#D4AF37',
  'Risky': '#F59E0B',
  'High Risk': '#EF4444',
};

export const RISK_GRADIENTS: Record<string, string> = {
  'Excellent': 'from-emerald-500 to-emerald-400',
  'Good': 'from-green-500 to-emerald-400',
  'Fair': 'from-yellow-500 to-amber-400',
  'Risky': 'from-orange-500 to-amber-400',
  'High Risk': 'from-red-500 to-rose-400',
};
