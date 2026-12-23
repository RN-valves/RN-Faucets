import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Product Quality & Testing Standards | RN Valves & Faucets",
  description:
    "Discover how RN Valves & Faucets engineers every PTMT faucet, CP brass mixer, shower, and ball valve for 5 Lakh+ smooth cycles, 100% zero-leak pressure testing, and hard-water durability since 2000.",
  alternates: {
    canonical: "https://rnvalves.com/quality",
  },
  openGraph: {
    title: "Product Quality & Testing Standards | RN Valves & Faucets",
    description:
      "ISO 9001:2015 certified manufacturing, 5,00,000+ cycle endurance rigs, 200+ hour salt-spray validation, and 100% piece-by-piece hydrostatic pressure testing.",
    url: "https://rnvalves.com/quality",
    images: ["/images/r-and-d/quality-assurance-ptmt-lab.webp"],
  },
};

export default function QualityLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
