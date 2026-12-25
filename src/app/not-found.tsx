import Link from "next/link";
import Header from "@/components/Header";
import FooterSection from "@/components/FooterSection";

export default function NotFound() {
  return (
    <main style={{ width: "100%", minHeight: "100vh", backgroundColor: "#ffffff" }}>
      <Header />
      <section
        data-header-theme="light"
        style={{
          maxWidth: "720px",
          margin: "0 auto",
          padding: "160px 24px 120px",
          textAlign: "center",
          fontFamily: "'Manrope', system-ui, sans-serif",
        }}
      >
        <p
          style={{
            fontSize: "13px",
            fontWeight: 700,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: "#0284c7",
            marginBottom: "10px",
          }}
        >
          404 — Page Not Found
        </p>
        <h1 style={{ fontSize: "30px", fontWeight: 800, color: "#0f172a", marginBottom: "12px" }}>
          This Page Could Not Be Found
        </h1>
        <p style={{ fontSize: "15px", color: "#64748b", lineHeight: 1.65, marginBottom: "28px" }}>
          The link you followed may be outdated, discontinued, or moved. Explore our complete range
          of faucets, showers, valves, and bathroom accessories below.
        </p>
        <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" }}>
          <Link
            href="/faucets/all"
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "12px 26px",
              borderRadius: "8px",
              background: "#0f172a",
              color: "#ffffff",
              fontSize: "14px",
              fontWeight: 700,
              textDecoration: "none",
            }}
          >
            Browse All Products
          </Link>
          <Link
            href="/"
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "12px 26px",
              borderRadius: "8px",
              border: "1px solid #cbd5e1",
              background: "#ffffff",
              color: "#0f172a",
              fontSize: "14px",
              fontWeight: 700,
              textDecoration: "none",
            }}
          >
            Go to Homepage
          </Link>
        </div>
      </section>
      <FooterSection />
    </main>
  );
}
