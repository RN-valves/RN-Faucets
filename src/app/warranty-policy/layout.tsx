import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Warranty Policy | RN Valves & Faucets",
  description:
    "Read the official RN Valves & Faucets manufacturer warranty policy covering PTMT taps, CP brass faucets, showers, cartridges, valves, and bathroom accessories across residential and commercial installations.",
  alternates: {
    canonical: "https://rnvalves.com/warranty-policy",
  },
  openGraph: {
    title: "Warranty Policy | RN Valves & Faucets",
    description:
      "Official manufacturer warranty terms, coverage periods, and service claim process for RN Valves & Faucets products.",
    url: "https://rnvalves.com/warranty-policy",
    siteName: "RN Valves & Faucets",
    type: "website",
  },
};

export default function WarrantyPolicyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
