// App-wide configuration, read once from public build-time variables (EXPO_PUBLIC_*).
// Never put secrets here: everything in EXPO_PUBLIC_* ships inside the app.

import Constants from 'expo-constants';

const trim = (value: string | undefined) => value?.trim().replace(/\/$/, '') || undefined;

export const AppConfig = {
  name: 'EngCollo',
  version: Constants.expoConfig?.version ?? '0.0.0',
  /** EngCollo API base URL. Unset: lessons run on the built-in phrase bank and model answers. */
  apiUrl: trim(process.env.EXPO_PUBLIC_API_URL),
  /** Public pages required by the App Store and Google Play. */
  privacyPolicyUrl: trim(process.env.EXPO_PUBLIC_PRIVACY_URL),
  termsUrl: trim(process.env.EXPO_PUBLIC_TERMS_URL),
  supportEmail: process.env.EXPO_PUBLIC_SUPPORT_EMAIL?.trim() || undefined,
  /**
   * Sentry DSN for crash reports (not a secret: it only allows sending events). Unset: no reporting.
   * Setting it means crash data leaves the phone: declare it in the privacy policy and store forms.
   */
  sentryDsn: process.env.EXPO_PUBLIC_SENTRY_DSN?.trim() || undefined,
  /** Build environment shown in Sentry: development / preview / production. */
  environment: process.env.EXPO_PUBLIC_APP_ENV?.trim() || (__DEV__ ? 'development' : 'production'),
  /** How long to wait for AI feedback before falling back to model answers. */
  requestTimeoutMs: 30_000,
} as const;
