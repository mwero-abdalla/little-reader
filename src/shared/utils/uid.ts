import { AccountType } from '@/shared/types/models';

const UID_CHARS = 'abcdefghijklmnopqrstuvwxyz0123456789';

/**
 * Generates a canonical UID in the format `<type>-<countryCode>-<6charHash>`.
 *
 * Examples:
 *   generateUid('parent',  'KE') → "parent-ke-a3f9b2"
 *   generateUid('kid',     'TZ') → "kid-tz-c71d84"
 *   generateUid('teacher', 'NG') → "teacher-ng-004f21"
 *
 * NOTE: The server always checks for collisions before persisting. A provisional
 * UID created offline will be canonicalised on first sync if a collision occurs.
 */
export function generateUid(type: AccountType | 'kid', countryCode: string): string {
  const hash = Array.from({ length: 6 }, () =>
    UID_CHARS[Math.floor(Math.random() * UID_CHARS.length)],
  ).join('');
  return `${type}-${countryCode.toLowerCase()}-${hash}`;
}

/**
 * Parses a UID string into its component parts.
 * Returns null if the UID does not match the expected format.
 */
export function parseUid(uid: string): { type: string; countryCode: string; hash: string } | null {
  const parts = uid.split('-');
  if (parts.length !== 3) {
    return null;
  }
  const [type, countryCode, hash] = parts;
  if (!type || !countryCode || !hash || hash.length !== 6) {
    return null;
  }
  return { type, countryCode, hash };
}

/**
 * Returns true if `uid` follows the expected UID format.
 */
export function isValidUid(uid: string): boolean {
  return parseUid(uid) !== null;
}

/**
 * Checks whether two kid records are likely duplicates based on name and
 * date of birth similarity. Used for near-dedup warnings before creating a
 * new kid record offline.
 *
 * Match criteria (all must pass):
 *  - Names match after normalisation (lowercase, trimmed)
 *  - dateOfBirth matches exactly (if both records have it)
 */
export function areLikelyDuplicateKids(
  a: { name: string; dateOfBirth?: string },
  b: { name: string; dateOfBirth?: string },
): boolean {
  const normaliseName = (n: string) => n.toLowerCase().trim();
  const nameMatch = normaliseName(a.name) === normaliseName(b.name);

  if (!nameMatch) {
    return false;
  }

  // If both have DOB, require it to match too
  if (a.dateOfBirth && b.dateOfBirth) {
    return a.dateOfBirth === b.dateOfBirth;
  }

  // Name alone is enough for a warning when DOB is absent
  return true;
}
