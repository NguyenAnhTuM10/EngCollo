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
  /** How long to wait for AI feedback before falling back to model answers. */
  requestTimeoutMs: 30_000,
} as const;
