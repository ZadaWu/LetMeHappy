/**
 * API 服务层 - 封装后端 API 调用
 */

import { auth } from '../lib/firebase';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
const API_V1 = `${API_BASE_URL}/api/v1`;

/**
 * 获取当前用户的 ID Token
 * 如果 auth 还没准备好，等待一小段时间
 */
async function getAuthToken(): Promise<string | null> {
  // 如果 currentUser 已经存在，直接获取 token
  if (auth.currentUser) {
    return auth.currentUser.getIdToken();
  }

  // 等待 auth 状态准备好 (最多等 2 秒)
  return new Promise((resolve) => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      unsubscribe();
      if (user) {
        user.getIdToken().then(resolve).catch(() => resolve(null));
      } else {
        resolve(null);
      }
    });

    // 超时保护
    setTimeout(() => {
      unsubscribe();
      resolve(null);
    }, 2000);
  });
}

/**
 * 创建带认证的请求头
 */
async function getAuthHeaders(): Promise<Record<string, string>> {
  const token = await getAuthToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface ChatRequest {
  message: string;
  mood?: string;
  context?: ChatMessage[];
  stream?: boolean;
}

export interface ChatResponse {
  message: string;
  sentiment_label?: string;
  created_at: string;
}

export class ApiError extends Error {
  status: number;
  code?: string;
  data?: unknown;

  constructor(message: string, status: number, code?: string, data?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.data = data;
  }
}

export interface MoodTrackRequest {
  mood: string;
  intensity?: number;
  note?: string;
}

export interface MoodTrackResponse {
  success: boolean;
  record: {
    mood: string;
    intensity: number;
    note?: string;
    recorded_at: string;
  };
  ai_response?: string;
}

export interface MoodHistoryRecord {
  id: string;
  user_id: string;
  mood: string;
  intensity: number;
  note?: string;
  recorded_at: string;
}

export interface JournalEntryCreateRequest {
  title?: string;
  content: string;
  mood?: string;
  tags?: string[];
}

export interface JournalEntryResponse {
  id: string;
  user_id: string;
  title?: string;
  content: string;
  mood?: string;
  tags?: string[];
  word_count: number;
  created_at: string;
  updated_at: string;
}

export interface MeditationStatsResponse {
  total_sessions: number;
  total_duration_seconds: number;
  total_duration_formatted: string;
}

export interface JournalPolishRequest {
  title?: string;
  content: string;
}

export interface JournalPolishResponse {
  polished_content: string;
}

export interface WarmHugResponse {
  success: boolean;
  message: string;
  recorded_at: string;
}

export interface UserStatsResponse {
  check_ins: number;
  day_streak: number;
  top_mood?: string | null;
  journal_entries: number;
  active_goals: number;
  completed_goals: number;
  meditation: {
    total_sessions: number;
    total_duration_seconds: number;
    total_duration_formatted: string;
  };
}

export interface Goal {
  id: string;
  user_id: string;
  title: string;
  description?: string;
  deadline?: string;
  reminder_frequency?: 'daily' | 'weekly' | 'none';
  progress: number;
  is_active: boolean;
  check_in_count: number;
  last_check_in?: string;
  completed_at?: string;
  created_at: string;
  updated_at: string;
}

export interface GoalCreateRequest {
  title: string;
  description?: string;
  deadline?: string;
  reminder_frequency?: 'daily' | 'weekly' | 'none';
}

export interface GoalCheckInResponse {
  success: boolean;
  goal: Goal;
  progress_before: number;
  progress_after: number;
}

export interface Milestone {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  in_progress: boolean;
  created_at: string;
}

export interface ReminderResponse {
  id: string;
  user_id: string;
  goal_id: string;
  frequency: 'daily' | 'weekly' | 'custom';
  time: string; // HH:MM
  push_notification: boolean;
  email_reminder: boolean;
  sound_alert: boolean;
  is_active: boolean;
  created_at: string;
}

export interface ReminderCreateRequest {
  goal_id: string;
  frequency: 'daily' | 'weekly' | 'custom';
  time: string; // HH:MM
  push_notification: boolean;
  email_reminder: boolean;
  sound_alert: boolean;
}

export interface HistoryTimelineItem {
  id: string;
  type: 'mood' | 'journal' | 'goal' | 'meditation';
  title: string;
  subtitle?: string;
  timestamp_ms: number;
  goal_id?: string;
}

export interface HistoryTimelineResponse {
  items: HistoryTimelineItem[];
  next_cursor: number | null;
  has_more: boolean;
}

export interface BillingStatusResponse {
  plan: 'free' | 'premium_monthly' | 'premium_yearly';
  status: 'active' | 'pending' | 'canceled' | 'expired';
  provider: string;
  ads_enabled: boolean;
  period_ends_at?: string | null;
  usage: {
    monthly_used: number;
    daily_used: number;
    monthly_limit: number;
    daily_limit_after_monthly: number;
    remaining_this_month: number;
    remaining_today_after_limit: number;
    can_chat: boolean;
  };
  updated_at: string;
}

export interface BillingSubscribeResponse {
  plan: string;
  provider: string;
  checkout_url: string;
}

/**
 * 发送聊天消息 (非流式)
 */
export async function sendChatMessage(request: ChatRequest): Promise<ChatResponse> {
  const headers = await getAuthHeaders();
  const response = await fetch(`${API_V1}/chat/completions`, {
    method: 'POST',
    headers,
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    let payload: any = null;
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }
    if (response.status === 401) {
      throw new ApiError('Unauthorized: Please sign in again', 401, 'UNAUTHORIZED', payload);
    }
    const detail = payload?.detail;
    const message = typeof detail?.message === 'string'
      ? detail.message
      : typeof detail === 'string'
        ? detail
        : `API Error: ${response.status}`;
    const code = typeof detail?.code === 'string' ? detail.code : undefined;
    throw new ApiError(message, response.status, code, detail ?? payload);
  }

  return response.json();
}

export async function getBillingStatus(): Promise<BillingStatusResponse> {
  const headers = await getAuthHeaders();
  const response = await fetch(`${API_V1}/billing/me`, { headers });
  if (!response.ok) {
    if (response.status === 401) {
      throw new ApiError('Unauthorized: Please sign in again', 401, 'UNAUTHORIZED');
    }
    throw new ApiError(`Get billing status failed: ${response.status}`, response.status);
  }
  return response.json();
}

export async function createBillingCheckout(cycle: 'monthly' | 'yearly'): Promise<BillingSubscribeResponse> {
  const headers = await getAuthHeaders();
  const response = await fetch(`${API_V1}/billing/subscribe`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ cycle }),
  });
  if (!response.ok) {
    let payload: any = null;
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }
    const detail = payload?.detail;
    const message = typeof detail === 'string' ? detail : `Checkout failed: ${response.status}`;
    throw new ApiError(message, response.status, 'CHECKOUT_FAILED', payload);
  }
  return response.json();
}

/**
 * 发送聊天消息 (流式 SSE)
 */
export async function* sendChatMessageStream(
  request: ChatRequest
): AsyncGenerator<string, void, unknown> {
  const headers = await getAuthHeaders();
  const response = await fetch(`${API_V1}/chat/completions/stream`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ ...request, stream: true }),
  });

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error('Unauthorized: Please sign in again');
    }
    throw new Error(`API Error: ${response.status}`);
  }

  const reader = response.body?.getReader();
  if (!reader) {
    throw new Error('Response body is null');
  }

  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';

    for (const line of lines) {
      if (line.startsWith('data: ')) {
        const data = line.slice(6);
        if (data === '[DONE]') {
          return;
        }
        if (data) {
          yield data;
        }
      }
    }
  }
}

/**
 * 记录情绪
 */
export async function trackMood(request: MoodTrackRequest): Promise<MoodTrackResponse> {
  const headers = await getAuthHeaders();
  const response = await fetch(`${API_V1}/mood/track`, {
    method: 'POST',
    headers,
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error('Unauthorized: Please sign in again');
    }
    throw new Error(`API Error: ${response.status}`);
  }

  return response.json();
}

/**
 * 获取情绪问候语
 */
export async function getMoodGreeting(mood: string): Promise<{ mood: string; greeting: string }> {
  const headers = await getAuthHeaders();
  const response = await fetch(`${API_V1}/mood/greeting/${mood}`, { headers });

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error('Unauthorized: Please sign in again');
    }
    throw new Error(`API Error: ${response.status}`);
  }

  return response.json();
}

export async function getMoodHistory(limit = 30): Promise<MoodHistoryRecord[]> {
  const headers = await getAuthHeaders();
  const response = await fetch(`${API_V1}/mood/history?limit=${limit}`, { headers });

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error('Unauthorized: Please sign in again');
    }
    throw new Error(`Get mood history failed: ${response.status}`);
  }

  const payload = await response.json();
  return payload.history || [];
}

/**
 * 创建日记（持久化到 Firebase/Firestore）
 */
export async function createJournalEntry(
  request: JournalEntryCreateRequest
): Promise<JournalEntryResponse> {
  const headers = await getAuthHeaders();
  const response = await fetch(`${API_V1}/journal`, {
    method: 'POST',
    headers,
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error('Unauthorized: Please sign in again');
    }
    const errorText = await response.text();
    throw new Error(`Journal save failed (${response.status}): ${errorText}`);
  }

  return response.json();
}

export async function getJournalEntries(limit = 50): Promise<JournalEntryResponse[]> {
  const headers = await getAuthHeaders();
  const response = await fetch(`${API_V1}/journal?limit=${limit}`, { headers });

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error('Unauthorized: Please sign in again');
    }
    const errorText = await response.text();
    throw new Error(`Get journals failed (${response.status}): ${errorText}`);
  }

  return response.json();
}

export async function polishJournalEntry(
  request: JournalPolishRequest
): Promise<JournalPolishResponse> {
  const headers = await getAuthHeaders();
  const response = await fetch(`${API_V1}/journal/polish`, {
    method: 'POST',
    headers,
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error('Unauthorized: Please sign in again');
    }
    const errorText = await response.text();
    throw new Error(`Journal polish failed (${response.status}): ${errorText}`);
  }

  return response.json();
}

export async function requestWarmHug(): Promise<WarmHugResponse> {
  const headers = await getAuthHeaders();
  const response = await fetch(`${API_V1}/mood/hug`, {
    method: 'POST',
    headers,
  });

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error('Unauthorized: Please sign in again');
    }
    const errorText = await response.text();
    throw new Error(`Warm hug failed (${response.status}): ${errorText}`);
  }

  return response.json();
}

export async function getUserStats(): Promise<UserStatsResponse> {
  const headers = await getAuthHeaders();
  const response = await fetch(`${API_V1}/stats/me`, { headers });
  if (!response.ok) {
    if (response.status === 401) {
      throw new Error('Unauthorized: Please sign in again');
    }
    throw new Error(`API Error: ${response.status}`);
  }
  return response.json();
}

export async function getMeditationStats(): Promise<MeditationStatsResponse> {
  const headers = await getAuthHeaders();
  const response = await fetch(`${API_V1}/meditation/stats`, { headers });
  if (!response.ok) {
    if (response.status === 401) {
      throw new Error('Unauthorized: Please sign in again');
    }
    throw new Error(`Get meditation stats failed: ${response.status}`);
  }
  return response.json();
}

export async function createGoal(request: GoalCreateRequest): Promise<Goal> {
  const headers = await getAuthHeaders();
  const response = await fetch(`${API_V1}/goals`, {
    method: 'POST',
    headers,
    body: JSON.stringify(request),
  });
  if (!response.ok) {
    if (response.status === 401) {
      throw new Error('Unauthorized: Please sign in again');
    }
    throw new Error(`Create goal failed: ${response.status}`);
  }
  return response.json();
}

export async function getGoals(activeOnly = true): Promise<Goal[]> {
  const headers = await getAuthHeaders();
  const response = await fetch(`${API_V1}/goals?active_only=${activeOnly}`, { headers });
  if (!response.ok) {
    if (response.status === 401) {
      throw new Error('Unauthorized: Please sign in again');
    }
    throw new Error(`Get goals failed: ${response.status}`);
  }
  return response.json();
}

export async function getGoal(goalId: string): Promise<Goal> {
  const headers = await getAuthHeaders();
  const response = await fetch(`${API_V1}/goals/${goalId}`, { headers });
  if (!response.ok) {
    if (response.status === 401) {
      throw new Error('Unauthorized: Please sign in again');
    }
    throw new Error(`Get goal failed: ${response.status}`);
  }
  return response.json();
}

export async function checkInGoal(goalId: string, progressIncrement = 5): Promise<GoalCheckInResponse> {
  const headers = await getAuthHeaders();
  const response = await fetch(`${API_V1}/goals/${goalId}/check-in`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ progress_increment: progressIncrement }),
  });
  if (!response.ok) {
    if (response.status === 401) {
      throw new Error('Unauthorized: Please sign in again');
    }
    throw new Error(`Goal check-in failed: ${response.status}`);
  }
  return response.json();
}

export async function getMilestones(goalId: string): Promise<Milestone[]> {
  const headers = await getAuthHeaders();
  const response = await fetch(`${API_V1}/goals/${goalId}/milestones`, { headers });
  if (!response.ok) {
    if (response.status === 401) {
      throw new Error('Unauthorized: Please sign in again');
    }
    throw new Error(`Get milestones failed: ${response.status}`);
  }
  return response.json();
}

export async function createReminder(request: ReminderCreateRequest): Promise<ReminderResponse> {
  const headers = await getAuthHeaders();
  const response = await fetch(`${API_V1}/reminders`, {
    method: 'POST',
    headers,
    body: JSON.stringify(request),
  });
  if (!response.ok) {
    if (response.status === 401) {
      throw new Error('Unauthorized: Please sign in again');
    }
    throw new Error(`Create reminder failed: ${response.status}`);
  }
  return response.json();
}

export async function logMeditationSession(
  durationSeconds: number,
  options?: {
    sessionType?: 'breathing' | 'guided' | 'silent';
    completed?: boolean;
  }
): Promise<void> {
  const headers = await getAuthHeaders();
  const sessionType = options?.sessionType ?? 'breathing';
  const completed = options?.completed ?? true;
  const response = await fetch(`${API_V1}/meditation/sessions`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      duration_seconds: durationSeconds,
      session_type: sessionType,
      completed,
    }),
  });
  if (!response.ok) {
    if (response.status === 401) {
      throw new Error('Unauthorized: Please sign in again');
    }
    throw new Error(`Log meditation failed: ${response.status}`);
  }
}

export async function getMeditationHistory(limit = 30): Promise<
  Array<{
    id: string;
    user_id: string;
    duration_seconds: number;
    session_type: string;
    completed: boolean;
    completed_at: string;
  }>
> {
  const headers = await getAuthHeaders();
  const response = await fetch(`${API_V1}/meditation/sessions?limit=${limit}`, { headers });
  if (!response.ok) {
    if (response.status === 401) {
      throw new Error('Unauthorized: Please sign in again');
    }
    throw new Error(`Get meditation history failed: ${response.status}`);
  }
  return response.json();
}

export async function getHistoryTimeline(limit = 20, cursor?: number): Promise<HistoryTimelineResponse> {
  const headers = await getAuthHeaders();
  const params = new URLSearchParams({ limit: String(limit) });
  if (cursor) params.set('cursor', String(cursor));
  const response = await fetch(`${API_V1}/history/timeline?${params.toString()}`, { headers });
  if (!response.ok) {
    if (response.status === 401) {
      throw new Error('Unauthorized: Please sign in again');
    }
    throw new Error(`Get history timeline failed: ${response.status}`);
  }
  return response.json();
}

export async function getHistoryByType(
  type: 'mood' | 'journal' | 'goal' | 'meditation',
  limit = 20,
  cursor?: number
): Promise<HistoryTimelineResponse> {
  const headers = await getAuthHeaders();
  const params = new URLSearchParams({ limit: String(limit) });
  if (cursor) params.set('cursor', String(cursor));
  const response = await fetch(`${API_V1}/history/${type}?${params.toString()}`, { headers });
  if (!response.ok) {
    if (response.status === 401) {
      throw new Error('Unauthorized: Please sign in again');
    }
    throw new Error(`Get history ${type} failed: ${response.status}`);
  }
  return response.json();
}

/**
 * 健康检查
 */
export async function healthCheck(): Promise<{ status: string; version: string }> {
  const response = await fetch(`${API_BASE_URL}/health`);

  if (!response.ok) {
    throw new Error(`API Error: ${response.status}`);
  }

  return response.json();
}
