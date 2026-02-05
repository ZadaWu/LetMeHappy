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
    if (response.status === 401) {
      throw new Error('Unauthorized: Please sign in again');
    }
    throw new Error(`API Error: ${response.status}`);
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
