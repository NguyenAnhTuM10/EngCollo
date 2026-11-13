// Liveness check for hosting platforms and uptime monitors.

import type { Context } from 'hono';

export function createHealthController(info: { model: string; version: string }) {
  return {
    show(c: Context) {
      return c.json({ ok: true, version: info.version, model: info.model });
    },
  };
}
