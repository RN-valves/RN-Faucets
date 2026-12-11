/**
 * Shared IST (Asia/Kolkata) date/time formatters so orders always display exact
 * Indian Standard Time regardless of Docker/server UTC timezone.
 */

export function formatOrderDateTimeIST(
  createdAt?: string | Date | null,
  fallbackOrderDate?: string | null
): string {
  if (createdAt) {
    const d = createdAt instanceof Date ? createdAt : new Date(createdAt);
    if (!isNaN(d.getTime())) {
      return d.toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });
    }
  }
  return fallbackOrderDate || "—";
}

export function formatOrderDateIST(
  createdAt?: string | Date | null,
  fallbackOrderDate?: string | null
): string {
  if (createdAt) {
    const d = createdAt instanceof Date ? createdAt : new Date(createdAt);
    if (!isNaN(d.getTime())) {
      return d.toLocaleDateString("en-GB", {
        timeZone: "Asia/Kolkata",
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    }
  }
  if (fallbackOrderDate) {
    const d = new Date(fallbackOrderDate);
    if (!isNaN(d.getTime())) {
      return d.toLocaleDateString("en-GB", {
        timeZone: "Asia/Kolkata",
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    }
    return fallbackOrderDate;
  }
  return new Date().toLocaleDateString("en-GB", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
