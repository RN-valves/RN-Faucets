import crypto from "crypto";

const SCRYPT_PREFIX = "scrypt$";
const KEY_LEN = 64;

/**
 * Hashes a plaintext password using Node's built-in scrypt with a 16-byte random salt.
 * Output format: scrypt$<saltHex>$<hashHex>
 */
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, KEY_LEN).toString("hex");
  return `${SCRYPT_PREFIX}${salt}$${derived}`;
}

export function isHashedPassword(stored?: string | null): boolean {
  return typeof stored === "string" && stored.startsWith(SCRYPT_PREFIX);
}

/**
 * Constant-time string comparison safe against timing side-channels.
 */
export function safeEqualStrings(a: string, b: string): boolean {
  if (!a || !b) return false;
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Verifies an entered password against either a salted scrypt hash
 * or a legacy plaintext password (returning needsUpgrade=true for seamless migration).
 */
export function verifyPassword(
  entered: string,
  stored?: string | null
): { valid: boolean; needsUpgrade: boolean } {
  if (!entered || !stored) return { valid: false, needsUpgrade: false };

  if (stored.startsWith(SCRYPT_PREFIX)) {
    const parts = stored.split("$");
    if (parts.length !== 3) return { valid: false, needsUpgrade: false };
    const [, salt, hashHex] = parts;
    try {
      const derived = crypto.scryptSync(entered, salt, KEY_LEN);
      const storedBuf = Buffer.from(hashHex, "hex");
      if (derived.length !== storedBuf.length) {
        return { valid: false, needsUpgrade: false };
      }
      return {
        valid: crypto.timingSafeEqual(derived, storedBuf),
        needsUpgrade: false,
      };
    } catch {
      return { valid: false, needsUpgrade: false };
    }
  }

  // Legacy plaintext compatibility with constant-time compare (auto-upgraded on login)
  const valid = safeEqualStrings(entered, stored);
  return { valid, needsUpgrade: valid };
}
