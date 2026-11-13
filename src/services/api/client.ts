// Thin HTTP client for the EngCollo API: JSON in, JSON out, a timeout, and one error type.

import { AppConfig } from '@/config/app';

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export function apiAvailable(): boolean {
  return Boolean(AppConfig.apiUrl);
}

export async function postJson<T>(path: string, body: unknown): Promise<T> {
  if (!AppConfig.apiUrl) throw new ApiError(0, 'not_configured', 'API URL is not set');

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), AppConfig.requestTimeoutMs);
  try {
    const res = await fetch(`${AppConfig.apiUrl}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new ApiError(res.status, data.error ?? 'http_error', data.message ?? `HTTP ${res.status}`);
    return data as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(0, controller.signal.aborted ? 'timeout' : 'network', String(error));
  } finally {
    clearTimeout(timer);
  }
}
