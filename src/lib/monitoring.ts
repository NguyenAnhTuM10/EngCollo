// Crash and error reporting (Sentry). Off unless the build sets EXPO_PUBLIC_SENTRY_DSN, and off in
// development. Privacy rules, matching the AI consent promise that learner text stays on the phone:
// no screen replay, no screenshots, no personal data, no learner id, no console breadcrumbs.

import * as Sentry from '@sentry/react-native';
import type { ComponentType } from 'react';

import { AppConfig } from '@/config/app';

export const monitoringEnabled = Boolean(AppConfig.sentryDsn) && !__DEV__;

export function initMonitoring(): void {
  if (!monitoringEnabled) return;
  Sentry.init({
    dsn: AppConfig.sentryDsn,
    environment: AppConfig.environment,
    sendDefaultPii: false,
    attachScreenshot: false,
    attachViewHierarchy: false,
    // Errors only: no performance tracing (keeps within the free quota and sends less).
    tracesSampleRate: 0,
    beforeBreadcrumb: (crumb) => (crumb.category === 'console' ? null : crumb),
  });
}

/** Wraps the root layout so render errors are reported; a no-op when monitoring is off. */
export function withMonitoring(Root: ComponentType): ComponentType {
  return monitoringEnabled ? Sentry.wrap(Root) : Root;
}
