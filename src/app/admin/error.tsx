"use client";

import { useEffect } from "react";
import { AlertCircle, RefreshCw, Home } from "lucide-react";
import Link from "next/link";
import { attemptChunkErrorAutoReload, forceCacheBustedReload, isChunkLoadError } from "@/lib/chunkRecovery";

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const isChunkErr = isChunkLoadError(error);

  useEffect(() => {
    console.error("Admin Section Error:", error);
    attemptChunkErrorAutoReload(error);
  }, [error]);

  return (
    <div
      style={{
        minHeight: "70vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
        fontFamily: "'Manrope', system-ui, sans-serif",
      }}
    >
      <div
        style={{
          maxWidth: "500px",
          width: "100%",
          background: "#FFFFFF",
          border: "1px solid #E5E7EB",
          borderRadius: "12px",
          padding: "32px",
          textAlign: "center",
          boxShadow: "0 10px 30px rgba(0, 0, 0, 0.06)",
        }}
      >
        <div
          style={{
            width: "54px",
            height: "54px",
            borderRadius: "50%",
            background: "#FEE2E2",
            color: "#DC2626",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto 16px",
          }}
        >
          <AlertCircle size={28} />
        </div>

        <h2 style={{ fontSize: "20px", fontWeight: 800, color: "#111827", margin: "0 0 8px" }}>
          Admin View Error
        </h2>

        <p style={{ fontSize: "13.5px", color: "#6B7280", margin: "0 0 16px", lineHeight: "1.5" }}>
          {isChunkErr
            ? "A new update was just deployed. Click Refresh Page to load the latest admin view."
            : error?.message || "An unexpected error occurred while loading this admin panel view."}
        </p>

        {isChunkErr && error?.message && (
          <p
            style={{
              fontSize: "11px",
              color: "#9CA3AF",
              background: "#F9FAFB",
              border: "1px solid #F3F4F6",
              borderRadius: "6px",
              padding: "6px 10px",
              margin: "0 0 18px",
              wordBreak: "break-word",
              fontFamily: "monospace",
            }}
          >
            {error.message}
          </p>
        )}

        <div style={{ display: "flex", gap: "10px", justifyContent: "center" }}>
          <button
            type="button"
            onClick={() => (isChunkErr ? forceCacheBustedReload() : reset())}
            style={{
              padding: "10px 18px",
              background: "#0077B6",
              color: "#FFFFFF",
              border: "none",
              borderRadius: "8px",
              fontSize: "13px",
              fontWeight: 700,
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
            }}
          >
            <RefreshCw size={14} /> {isChunkErr ? "Refresh Page" : "Try Again"}
          </button>

          <Link
            href="/admin/dashboard"
            style={{
              padding: "10px 18px",
              background: "#F3F4F6",
              color: "#374151",
              borderRadius: "8px",
              fontSize: "13px",
              fontWeight: 700,
              textDecoration: "none",
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
            }}
          >
            <Home size={14} /> Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
