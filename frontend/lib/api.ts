/* ==========================================================================
   FINSPHERE — API Client
   Typed fetch wrapper for all FastAPI backend endpoints.
   ========================================================================== */

import type {
  TokenResponse,
  SignupRequest,
  LoginRequest,
  UserUpdateRequest,
  PasswordChangeRequest,
  FinancialProfileRequest,
  FinancialProfileResponse,
  PredictionResponse,
  CreditHistoryItem,
  DashboardData,
  TrendData,
  SpendingData,
  LoanDistribution,
  HealthIndex,
  SimulationResult,
  PresetScenario,
  ChatMessage,
  Notification,
  User,
} from '@/types';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

// ─── Error Handling ──────────────────────────────────────────────────────────

export class ApiError extends Error {
  constructor(
    public status: number,
    public detail: string,
  ) {
    super(detail);
    this.name = 'ApiError';
  }
}

// ─── Core Fetch ──────────────────────────────────────────────────────────────

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('finsphere_token') : null;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({ detail: 'Request failed' }));
    throw new ApiError(response.status, body.detail || 'Request failed');
  }

  return response.json();
}

// ─── Authentication ──────────────────────────────────────────────────────────

export const auth = {
  signup: (data: SignupRequest) =>
    request<TokenResponse>('/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  login: (data: LoginRequest) =>
    request<TokenResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  me: () => request<User>('/api/auth/me'),

  update: (data: UserUpdateRequest) =>
    request<User>('/api/auth/me', {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  changePassword: (data: PasswordChangeRequest) =>
    request<{ message: string }>('/api/auth/change-password', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
};

// ─── Credit Scoring ──────────────────────────────────────────────────────────

export const credit = {
  getProfile: () =>
    request<FinancialProfileResponse>('/api/credit/profile'),

  saveProfile: (data: FinancialProfileRequest) =>
    request<FinancialProfileResponse>('/api/credit/profile', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  predict: () =>
    request<PredictionResponse>('/api/credit/predict'),

  history: () =>
    request<CreditHistoryItem[]>('/api/credit/history'),

  latest: () =>
    request<PredictionResponse>('/api/credit/latest'),
};

// ─── Analytics ───────────────────────────────────────────────────────────────

export const analytics = {
  dashboard: () =>
    request<DashboardData>('/api/analytics/dashboard'),

  trends: () =>
    request<TrendData>('/api/analytics/trends'),

  spending: () =>
    request<SpendingData>('/api/analytics/spending'),

  loans: () =>
    request<LoanDistribution>('/api/analytics/loans'),

  healthIndex: () =>
    request<HealthIndex>('/api/analytics/health-index'),
};

// ─── Simulator ───────────────────────────────────────────────────────────────

export const simulator = {
  predict: (modifications: Record<string, number>) =>
    request<SimulationResult>('/api/simulator/predict', {
      method: 'POST',
      body: JSON.stringify({ modifications }),
    }),

  presets: () =>
    request<{ scenarios: PresetScenario[] }>('/api/simulator/presets'),
};

// ─── AI Assistant ────────────────────────────────────────────────────────────

export const assistant = {
  chat: (message: string) =>
    request<ChatMessage>('/api/assistant/chat', {
      method: 'POST',
      body: JSON.stringify({ message }),
    }),

  history: () =>
    request<{ messages: ChatMessage[] }>('/api/assistant/history'),

  clearHistory: () =>
    request<{ message: string }>('/api/assistant/history', {
      method: 'DELETE',
    }),
};

// ─── Notifications ───────────────────────────────────────────────────────────

export const notifications = {
  list: () =>
    request<Notification[]>('/api/notifications/'),

  unreadCount: () =>
    request<{ unread_count: number }>('/api/notifications/unread-count'),

  markRead: (id: number) =>
    request<{ message: string }>(`/api/notifications/${id}/read`, {
      method: 'PUT',
    }),

  markAllRead: () =>
    request<{ message: string }>('/api/notifications/mark-all-read', {
      method: 'PUT',
    }),
};

// ─── Unified API export ─────────────────────────────────────────────────────

const api = {
  auth,
  credit,
  analytics,
  simulator,
  assistant,
  notifications,
};

export default api;
