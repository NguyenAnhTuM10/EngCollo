/**
 * Anonymous learner id (pure: no React Native, tested with node --test).
 *
 * Every install gets one on first launch, without any sign-in. It names the owner of the
 * progress on this phone so that, once accounts exist, signing in only has to attach this id
 * to the account and the progress follows. It is not a secret and is not sent anywhere yet.
 */

type CryptoLike = {
  randomUUID?: () => string;
  getRandomValues?: <T extends Uint8Array>(array: T) => T;
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

export function isUserId(value: unknown): value is string {
  return typeof value === 'string' && UUID.test(value);
}

function format(bytes: Uint8Array): string {
  bytes[6] = (bytes[6] & 0x0f) | 0x40; // version 4
  bytes[8] = (bytes[8] & 0x3f) | 0x80; // RFC 4122 variant
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

/** A random UUID v4. Uses the platform's crypto when present, else Math.random (fine: not a secret). */
export function newUserId(crypto: CryptoLike | undefined = (globalThis as { crypto?: CryptoLike }).crypto): string {
  if (crypto?.randomUUID) {
    const id = crypto.randomUUID().toLowerCase();
    if (isUserId(id)) return id;
  }
  const bytes = new Uint8Array(16);
  if (crypto?.getRandomValues) crypto.getRandomValues(bytes);
  else for (let i = 0; i < 16; i++) bytes[i] = Math.floor(Math.random() * 256);
  return format(bytes);
}
