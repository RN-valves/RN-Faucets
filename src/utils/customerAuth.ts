export interface CustomerSession {
  _id?: string;
  mobile: string;
  name?: string;
  email?: string;
  userCode: string;
  userType: "Customer" | "Business" | "Admin";
  role?: string;
  gstNumber?: string;
  businessName?: string;
  approvalStatus?: "Pending" | "Approved" | "Rejected";
}

const CUSTOMER_SESSION_KEY = "rn_customer_session";
const LEGACY_SAVED_ADDRESSES_KEY = "rn_saved_addresses";

function getSessionIdentityKey(session?: CustomerSession | null): string | null {
  if (!session) return null;
  const digits = String(session.mobile || "").replace(/\D/g, "").slice(-10);
  if (digits.length >= 6) return digits;
  const fallback = String(session.userCode || session._id || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "");
  return fallback || null;
}

/**
 * Returns a localStorage key strictly scoped to the currently signed-in user so
 * saved delivery addresses are NEVER leaked to another user on the same browser.
 */
export function getUserAddressesStorageKey(session?: CustomerSession | null): string | null {
  const identity = getSessionIdentityKey(session ?? getCustomerSession());
  return identity ? `${LEGACY_SAVED_ADDRESSES_KEY}_${identity}` : null;
}

export function getCustomerSession(): CustomerSession | null {
  if (typeof window === "undefined") return null;
  const stored = localStorage.getItem(CUSTOMER_SESSION_KEY);
  if (!stored) return null;
  try {
    return JSON.parse(stored);
  } catch {
    return null;
  }
}

export function setCustomerSession(session: CustomerSession) {
  if (typeof window === "undefined") return;
  const prevIdentity = getSessionIdentityKey(getCustomerSession());
  const nextIdentity = getSessionIdentityKey(session);
  // Always clear legacy unscoped address & last-order keys when signing in or switching users
  localStorage.removeItem(LEGACY_SAVED_ADDRESSES_KEY);
  if (prevIdentity && nextIdentity && prevIdentity !== nextIdentity) {
    localStorage.removeItem("last_placed_order");
  }
  localStorage.setItem(CUSTOMER_SESSION_KEY, JSON.stringify(session));
  window.dispatchEvent(new CustomEvent("customer-auth-changed"));
}

export function clearCustomerSession() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(CUSTOMER_SESSION_KEY);
  localStorage.removeItem("rn_user_session");
  localStorage.removeItem(LEGACY_SAVED_ADDRESSES_KEY);
  localStorage.removeItem("last_placed_order");
  document.cookie = "rn_session=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax";
  // Also clear server-side HttpOnly session cookie so next user never inherits previous auth state
  try {
    fetch("/api/auth/logout", { method: "POST", keepalive: true }).catch(() => {});
  } catch {
    // Ignore network errors during logout
  }
  window.dispatchEvent(new CustomEvent("customer-auth-changed"));
}
