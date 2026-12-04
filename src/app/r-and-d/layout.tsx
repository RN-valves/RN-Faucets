import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "R&D & Innovation | RN Valves & Faucets",
  description:
    "Explore RN Valves & Faucets' Research & Development Lab — 3D CAD engineering, virgin PTMT polymer science, fluid dynamics optimization, and 9-stage quality assurance testing.",
  alternates: {
    canonical: "https://rnvalves.com/r-and-d",
  },
  openGraph: {
    title: "R&D & Innovation | RN Valves & Faucets",
    description:
      "Research & Development, engineered for everyday excellence. Discover our PTMT & CP bath fittings engineering, CAD modeling, and quality assurance lab.",
    url: "https://rnvalves.com/r-and-d",
    type: "website",
    images: [
      {
        url: "/images/r-and-d/cad-ptmt-assembly-dark.webp",
        width: 1200,
        height: 675,
        alt: "RN Valves & Faucets R&D — 3D CAD & PTMT Faucet Engineering",
      },
    ],
  },
};

export default function ResearchAndDevelopmentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
