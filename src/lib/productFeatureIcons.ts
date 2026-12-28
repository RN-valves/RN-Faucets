export interface ProductFeatureIcon {
  src: string;
  label: string;
}

export const CATEGORY_FEATURE_ICONS: Record<string, ProductFeatureIcon[]> = {
  ptmt: [
    { src: "/icons/ptmt/easy-to-install.webp", label: "Easy to Install" },
    { src: "/icons/ptmt/everlasting-color.webp", label: "Everlasting Color" },
    { src: "/icons/ptmt/ideal-for-hard-water.webp", label: "Ideal for Hard Water" },
    { src: "/icons/ptmt/long-life-durability.webp", label: "Long Life Durability" },
    { src: "/icons/ptmt/rust-free.webp", label: "Rust Free" },
    { src: "/icons/ptmt/temperature-resistant.webp", label: "Temperature Resistant" },
    { src: "/icons/ptmt/water-saviour.webp", label: "Water Saviour" },
    { src: "/icons/ptmt/every-piece-tested.webp", label: "Every Piece Tested" },
  ],
  cp: [
    { src: "/icons/cp/cross-hatch-adhesion-tested.webp", label: "Cross Hatch Adhesion Tested" },
    { src: "/icons/cp/endurance-certified.webp", label: "Endurance Certified" },
    { src: "/icons/cp/every-piece-tested.webp", label: "Every Piece Tested" },
    { src: "/icons/cp/flow-rate-optimized.webp", label: "Flow Rate Optimized" },
    { src: "/icons/cp/leakage-test-approved.webp", label: "Leakage Test Approved" },
    { src: "/icons/cp/real-world-usage-tested.webp", label: "Real-World Usage Tested" },
    { src: "/icons/cp/salt-spray-tested.webp", label: "Salt Spray Tested" },
    { src: "/icons/cp/warranty-included.webp", label: "Warranty Included" },
  ],
  shower: [
    { src: "/icons/shower/anti-clog.webp", label: "Anti-Clog" },
    { src: "/icons/shower/easy-to-install.webp", label: "Easy to Install" },
    { src: "/icons/shower/ideal-for-hard-water.webp", label: "Ideal for Hard Water" },
    { src: "/icons/shower/temperature-resistant.webp", label: "Temperature Resistant" },
  ],
  "hand-shower": [
    { src: "/icons/hand-shower/easy-to-install.webp", label: "Easy to Install" },
    { src: "/icons/hand-shower/ideal-for-hard-water.webp", label: "Ideal for Hard Water" },
    { src: "/icons/hand-shower/temperature-resistant.webp", label: "Temperature Resistant" },
  ],
  "health-faucet-cp": [
    { src: "/icons/health-faucet-cp/easy-to-install.webp", label: "Easy to Install" },
    { src: "/icons/health-faucet-cp/ergonomic-grip.webp", label: "Ergonomic Grip" },
    { src: "/icons/health-faucet-cp/hygienic.webp", label: "Hygienic" },
    { src: "/icons/health-faucet-cp/leak-proof-design.webp", label: "Leak-proof Design" },
    { src: "/icons/health-faucet-cp/warranty-included.webp", label: "Warranty Included" },
  ],
  "health-faucet-ptmt": [
    { src: "/icons/health-faucet-ptmt/dual-direction-trigger.webp", label: "Dual-Direction Trigger" },
    { src: "/icons/health-faucet-ptmt/easy-to-install.webp", label: "Easy to Install" },
    { src: "/icons/health-faucet-ptmt/ergonomic-grip.webp", label: "Ergonomic Grip" },
    { src: "/icons/health-faucet-ptmt/hygienic.webp", label: "Hygienic" },
    { src: "/icons/health-faucet-ptmt/leak-proof-design.webp", label: "Leak-proof Design" },
    { src: "/icons/health-faucet-ptmt/warranty-included.webp", label: "Warranty Included" },
  ],
  "soap-dispenser": [
    { src: "/icons/soap-dispenser/easy-to-refill.webp", label: "Easy to Refill" },
    { src: "/icons/soap-dispenser/germs-free.webp", label: "Germs Free" },
    { src: "/icons/soap-dispenser/hygienic.webp", label: "Hygienic" },
    { src: "/icons/soap-dispenser/leak-proof-design.webp", label: "Leak-proof Design" },
    { src: "/icons/soap-dispenser/maintenance-free.webp", label: "Maintenance Free" },
    { src: "/icons/soap-dispenser/user-friendly.webp", label: "User Friendly" },
    { src: "/icons/soap-dispenser/versatile-use.webp", label: "Versatile Use" },
  ],
};

/**
 * Resolve the matching category-specific feature icon set for a product.
 * Checks most specific subcategories first (Soap Dispenser, Health Faucet PTMT/CP,
 * Hand Shower, Shower) before broader parent categories (PTMT Faucets, CP Faucets).
 */
export function resolveProductFeatureIcons(input: {
  category?: string | null;
  parentCategorySlug?: string | null;
  parentCategoryName?: string | null;
  subcategoryName?: string | null;
  routeCategory?: string | null;
  material?: string | null;
  productName?: string | null;
}): ProductFeatureIcon[] {
  const catStr = String(input.category || input.parentCategoryName || "").toLowerCase();
  const catSlug = String(input.parentCategorySlug || input.routeCategory || "").toLowerCase();
  const subStr = String(input.subcategoryName || input.routeCategory || "").toLowerCase();
  const matStr = String(input.material || "").toLowerCase();
  const nameStr = String(input.productName || "").toLowerCase();

  // 1. Soap & Sanitizer Dispensers
  if (
    subStr.includes("soap") ||
    subStr.includes("sanitizer") ||
    catSlug.includes("soap-sanitizer-dispenser") ||
    nameStr.includes("soap dispenser") ||
    nameStr.includes("sanitizer dispenser")
  ) {
    return CATEGORY_FEATURE_ICONS["soap-dispenser"];
  }

  // 2. Health Faucets & Jet Sprays (PTMT vs CP)
  if (
    subStr.includes("health faucet") ||
    subStr.includes("health-faucet") ||
    subStr.includes("jet spray") ||
    subStr.includes("jet-spray") ||
    catSlug === "health-hygiene" ||
    nameStr.includes("health faucet") ||
    nameStr.includes("jet spray")
  ) {
    const isPtmtHealth =
      matStr.includes("ptmt") ||
      nameStr.includes("ptmt") ||
      subStr.includes("ptmt");
    return isPtmtHealth
      ? CATEGORY_FEATURE_ICONS["health-faucet-ptmt"]
      : CATEGORY_FEATURE_ICONS["health-faucet-cp"];
  }

  // 3. Hand Showers (CP & PTMT)
  if (
    subStr.includes("hand shower") ||
    subStr.includes("hand-shower") ||
    catSlug.includes("hand-shower") ||
    nameStr.includes("hand shower")
  ) {
    return CATEGORY_FEATURE_ICONS["hand-shower"];
  }

  // 4. Showers (Overhead Showers, LED Showers, Magnetic Combo Showers, Exposed Shower Sets, Shower Panels)
  const isPipeOrArmOnly =
    subStr.includes("shower arm") ||
    subStr.includes("shower-arm") ||
    subStr.includes("connection pipe") ||
    subStr.includes("shower hose");
  if (
    !isPipeOrArmOnly &&
    (catSlug === "showers" ||
      catSlug === "exposed-shower-set-diverter-panel" ||
      catStr === "showers" ||
      catStr.includes("exposed shower") ||
      subStr.includes("shower"))
  ) {
    return CATEGORY_FEATURE_ICONS.shower;
  }

  // 5. PTMT Taps & Faucets (excluding garden pipes & waste pipes)
  const isGardenOrWastePipe =
    catStr.includes("garden") ||
    catStr.includes("waste pipe") ||
    catSlug === "ptmt-hoses-garden-pipes" ||
    subStr.includes("garden pipe") ||
    subStr.includes("waste pipe") ||
    subStr.includes("connection pipe");
  if (
    !isGardenOrWastePipe &&
    (catSlug === "ptmt-taps-or-faucets" ||
      catStr.includes("ptmt | high grade") ||
      catStr.includes("ptmt") ||
      matStr === "ptmt")
  ) {
    return CATEGORY_FEATURE_ICONS.ptmt;
  }

  // 6. CP Faucets & Single Lever Mixers
  if (
    catSlug === "cp-faucets" ||
    catSlug === "single-lever-mixer-sensor-faucets" ||
    catStr === "cp faucets" ||
    catStr.includes("single lever")
  ) {
    return CATEGORY_FEATURE_ICONS.cp;
  }

  return [];
}
