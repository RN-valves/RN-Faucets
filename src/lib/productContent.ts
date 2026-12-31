export type ProductCategoryProfile =
  | "ptmt"
  | "cp"
  | "shower"
  | "hand-shower"
  | "health-faucet-ptmt"
  | "health-faucet-cp"
  | "soap-dispenser"
  | "valve"
  | "accessory";

export interface ProductSpecRow {
  label: string;
  value: string;
  href?: string;
  linkText?: string;
}

export interface ProductEditorialContent {
  profile: ProductCategoryProfile;
  description: string;
  specifications: ProductSpecRow[];
  bullets: string[];
}

function cleanValue(val: unknown): string {
  const s = String(val ?? "").trim();
  if (!s) return "";
  const lower = s.toLowerCase();
  if (["-", "na", "n/a", "none", "null", "undefined"].includes(lower)) return "";
  return s;
}

export function resolveProductProfile(input: {
  category?: string | null;
  parentCategorySlug?: string | null;
  parentCategoryName?: string | null;
  subcategoryName?: string | null;
  routeCategory?: string | null;
  material?: string | null;
  productName?: string | null;
}): ProductCategoryProfile {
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
    return "soap-dispenser";
  }

  // 2. Health Faucets & Jet Sprays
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
    return isPtmtHealth ? "health-faucet-ptmt" : "health-faucet-cp";
  }

  // 3. Hand Showers
  if (
    subStr.includes("hand shower") ||
    subStr.includes("hand-shower") ||
    catSlug.includes("hand-shower") ||
    nameStr.includes("hand shower")
  ) {
    return "hand-shower";
  }

  // 4. Showers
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
    return "shower";
  }

  // 5. Valves (Ball Valve, Gate Valve, NRV, Float Valve)
  if (
    catSlug.includes("valve") ||
    catStr.includes("valve") ||
    subStr.includes("ball valve") ||
    subStr.includes("gate valve") ||
    nameStr.includes("ball valve") ||
    nameStr.includes("gate valve") ||
    nameStr.includes("check valve") ||
    nameStr.includes("non return valve")
  ) {
    return "valve";
  }

  // 6. PTMT Taps & Faucets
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
    return "ptmt";
  }

  // 7. CP Faucets & Single Lever Mixers
  if (
    catSlug === "cp-faucets" ||
    catSlug === "single-lever-mixer-sensor-faucets" ||
    catStr === "cp faucets" ||
    catStr.includes("single lever") ||
    catStr.includes("sensor faucet")
  ) {
    return "cp";
  }

  return "accessory";
}

function getFunctionalUsagePhrase(nameLower: string, profile: ProductCategoryProfile): string {
  if (nameLower.includes("2 in 1") || nameLower.includes("2-in-1") || nameLower.includes("two in one")) {
    return "ideal for dual-outlet wall-mounted water connections such as health faucets and cistern lines";
  }
  if (nameLower.includes("angle cock") || nameLower.includes("angle valve")) {
    return "ideal for concealed wall water outlets supplying basins, geysers, and flush cisterns";
  }
  if (nameLower.includes("bib cock") || nameLower.includes("long body") || nameLower.includes("short body")) {
    return "ideal for wall-mounted bathroom, utility, and outdoor water outlets";
  }
  if (nameLower.includes("pillar cock") || nameLower.includes("basin mixer") || nameLower.includes("tall boy")) {
    return "designed for washbasin deck mounting with smooth, splash-free water delivery";
  }
  if (nameLower.includes("sink cock") || nameLower.includes("sink mixer") || nameLower.includes("swan neck")) {
    return "crafted for kitchen sink installations with convenient spout reach and effortless everyday operation";
  }
  if (nameLower.includes("wall mixer") || nameLower.includes("diverter") || nameLower.includes("bath spout")) {
    return "engineered for balanced water control and reliable everyday bathing performance";
  }
  if (nameLower.includes("stop cock") || nameLower.includes("flush cock") || nameLower.includes("flush valve")) {
    return "built for dependable flow control and leak-free shut-off across residential and commercial plumbing lines";
  }
  if (nameLower.includes("sensor")) {
    return "engineered for touchless, hygienic operation and efficient water conservation in modern washrooms";
  }

  switch (profile) {
    case "ptmt":
      return "ideal for everyday wall-mounted and deck-mounted residential water outlets";
    case "cp":
      return "designed for modern bathrooms and kitchens demanding lasting mirror shine and smooth flow control";
    case "shower":
      return "designed to deliver a refreshing, even spray pattern with effortless anti-clog maintenance";
    case "hand-shower":
      return "ergonomically crafted for comfortable handheld bathing with steady, uniform water distribution";
    case "health-faucet-ptmt":
    case "health-faucet-cp":
      return "engineered for hygienic personal cleansing with responsive trigger control and leak-proof shut-off";
    case "soap-dispenser":
      return "designed for clean, hygienic liquid soap or sanitizer dispensing in homes and commercial washrooms";
    case "valve":
      return "precision-engineered for dependable flow shut-off, pressure stability, and leak-free pipeline control";
    default:
      return "crafted for dependable everyday bathroom and plumbing performance";
  }
}

function getProfileMaterialText(profile: ProductCategoryProfile, rawMaterial: string): string {
  const matLower = rawMaterial.toLowerCase();
  if (profile === "ptmt" || profile === "health-faucet-ptmt" || matLower === "ptmt") {
    return "High-grade P.T.M.T. (Polytetra Methylene Terephthalate) engineering polymer — rust-free, heat-resistant, and ideal for hard water.";
  }
  if (profile === "cp" || matLower === "cp" || matLower === "brass") {
    return "Solid brass construction with precision mirror chrome electroplating, tested for corrosion and salt-spray resistance.";
  }
  if (profile === "shower" || profile === "hand-shower") {
    return rawMaterial
      ? `${rawMaterial} body with easy-clean anti-clog silicone nozzles built for hard water resilience.`
      : "High-grade engineering polymer / ABS body with easy-clean anti-clog silicone nozzles for hard water resilience.";
  }
  if (profile === "health-faucet-cp") {
    return rawMaterial
      ? `${rawMaterial} with smooth chrome finish and leak-resistant internal shut-off mechanism.`
      : "High-grade ABS / brass construction with durable chrome finish and leak-resistant shut-off mechanism.";
  }
  if (profile === "soap-dispenser") {
    return rawMaterial
      ? `${rawMaterial} body with hygienic, corrosion-resistant pump mechanism.`
      : "High-grade durable polymer / ABS body with hygienic, leak-proof dispensing pump.";
  }
  if (profile === "valve") {
    return rawMaterial
      ? `${rawMaterial} — precision-machined for tight sealing and high working-pressure reliability.`
      : "Heavy-duty forged brass / industrial-grade construction machined for tight sealing and long service life.";
  }
  return rawMaterial
    ? `${rawMaterial} crafted to RN Valves & Faucets quality standards.`
    : "Durable bathroom-grade construction manufactured to RN Valves & Faucets ISO-certified quality standards.";
}

function getProfilePerformanceSpec(profile: ProductCategoryProfile): { label: string; value: string } {
  switch (profile) {
    case "ptmt":
      return {
        label: "Flow & Durability",
        value:
          "Smooth, splash-free water stream with hard-water scale resistance, everlasting color stability, and individual piece quality testing.",
      };
    case "cp":
      return {
        label: "Flow & Testing",
        value:
          "Flow-rate optimized aerator with endurance-certified spindle/cartridge — cross-hatch adhesion, leakage, and salt-spray tested.",
      };
    case "shower":
      return {
        label: "Spray Performance",
        value:
          "Anti-clog nozzle geometry engineered for uniform spray coverage, temperature resistance, and quick wipe-clean maintenance.",
      };
    case "hand-shower":
      return {
        label: "Spray & Ergonomics",
        value:
          "Lightweight ergonomic grip with steady spray output, temperature resistance, and universal standard connection compatibility.",
      };
    case "health-faucet-ptmt":
      return {
        label: "Trigger & Hygiene",
        value:
          "Dual-direction ergonomic trigger with smooth water pressure control and leak-proof shut-off for everyday bathroom hygiene.",
      };
    case "health-faucet-cp":
      return {
        label: "Trigger & Hygiene",
        value:
          "Ergonomic thumb trigger engineered for balanced spray force, easy installation, and dependable leak-proof performance.",
      };
    case "soap-dispenser":
      return {
        label: "Dispensing Mechanism",
        value:
          "Smooth, drip-free pump action with easy top-refill access designed for low-maintenance, germ-free daily use.",
      };
    case "valve":
      return {
        label: "Sealing & Operation",
        value:
          "Precision-tested shut-off mechanism for smooth quarter-turn operation and reliable leak-free pipeline control.",
      };
    default:
      return {
        label: "Quality Assurance",
        value:
          "Manufactured under ISO-certified processes and quality-checked for reliable everyday installation and longevity.",
      };
  }
}

export function buildProductEditorialContent(input: {
  name: string;
  code?: string;
  article?: string;
  colorName?: string;
  size?: string;
  material?: string;
  description?: string;
  bullets?: unknown[];
  category?: string;
  parentCategorySlug?: string;
  parentCategoryName?: string;
  subcategoryName?: string;
  routeCategory?: string;
  subcategoryHref?: string;
  innerPcs?: number;
  residentialWarranty?: number;
  commercialWarranty?: number;
}): ProductEditorialContent {
  const name = cleanValue(input.name) || "RN Valves Product";
  const nameLower = name.toLowerCase();
  const code = cleanValue(input.code);
  const article = cleanValue(input.article);
  const colorName = cleanValue(input.colorName);
  const size = cleanValue(input.size);
  const rawMaterial = cleanValue(input.material);
  const collectionName = cleanValue(input.subcategoryName) || cleanValue(input.category) || "RN Valves";

  const profile = resolveProductProfile({
    category: input.category,
    parentCategorySlug: input.parentCategorySlug,
    parentCategoryName: input.parentCategoryName,
    subcategoryName: input.subcategoryName,
    routeCategory: input.routeCategory,
    material: rawMaterial,
    productName: name,
  });

  // 1. Editorial description: use DB description only if rich and genuinely distinct from
  // the product title (normalizing punctuation/spaces so name-echo DB values never suppress
  // our unique variant editorial copy).
  const rawDesc = cleanValue(input.description);
  const normRawDesc = rawDesc.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const normName = nameLower.replace(/[^a-z0-9]+/g, " ").trim();
  const hasRichStoredDesc =
    rawDesc.length >= 65 &&
    normRawDesc !== normName &&
    !normName.includes(normRawDesc) &&
    !(normRawDesc.startsWith(normName) && normRawDesc.length - normName.length < 25);

  const usagePhrase = getFunctionalUsagePhrase(nameLower, profile);
  const materialShort =
    profile === "ptmt" || profile === "health-faucet-ptmt"
      ? "durable high-grade PTMT fitting"
      : profile === "cp"
      ? "precision-crafted chrome-plated brass fitting"
      : profile === "shower" || profile === "hand-shower"
      ? "modern anti-clog bath fitting"
      : profile === "health-faucet-cp"
      ? "hygienic chrome-finished health faucet"
      : profile === "soap-dispenser"
      ? "hygienic wall-mounted dispensing accessory"
      : profile === "valve"
      ? "heavy-duty precision valve"
      : "quality bath and plumbing fitting";

  const variantDetailParts: string[] = [];
  if (colorName && !nameLower.includes(colorName.toLowerCase())) {
    variantDetailParts.push(`${colorName} finish`);
  }
  if (size && !nameLower.includes(size.toLowerCase())) {
    variantDetailParts.push(`${size} size`);
  }
  const variantClause =
    variantDetailParts.length > 0 ? ` in ${variantDetailParts.join(", ")}` : "";
  const modelClause = code ? ` (Model ${code})` : "";

  const generatedDescription = `The ${name}${modelClause}${variantClause} is a ${materialShort} from the ${collectionName} range by RN Valves & Faucets, ${usagePhrase}. It delivers steady water flow, effortless operation, and dependable long-life performance for everyday use.`;

  const description = hasRichStoredDesc ? rawDesc : generatedDescription;

  // 2. Structured Specifications rows
  const specifications: ProductSpecRow[] = [];

  if (code) {
    specifications.push({
      label: "Model / SKU",
      value: article && article.toLowerCase() !== code.toLowerCase() ? `${code} (Article: ${article})` : code,
    });
  } else if (article) {
    specifications.push({ label: "Article Code", value: article });
  }

  if (collectionName) {
    specifications.push({
      label: "Collection",
      value: collectionName,
      href: input.subcategoryHref,
    });
  }

  if (colorName) {
    specifications.push({
      label: "Color / Finish",
      value: colorName,
    });
  }

  if (size) {
    specifications.push({
      label: "Size",
      value: size,
    });
  }

  specifications.push({
    label: "Material",
    value: getProfileMaterialText(profile, rawMaterial),
  });

  const perf = getProfilePerformanceSpec(profile);
  specifications.push(perf);

  if (input.innerPcs && input.innerPcs > 1) {
    specifications.push({
      label: "Box Pack",
      value: `Pack of ${input.innerPcs} Pieces`,
    });
  }

  const resWarranty = Number(input.residentialWarranty || 0);
  const comWarranty = Number(input.commercialWarranty || 0);
  let warrantyText =
    "Backed by RN Valves & Faucets manufacturer warranty against manufacturing defects.";
  if (resWarranty > 0 && comWarranty > 0) {
    warrantyText = `${resWarranty}-year residential & ${comWarranty}-year commercial manufacturer warranty against manufacturing defects.`;
  } else if (resWarranty > 0) {
    warrantyText = `${resWarranty}-year residential manufacturer warranty against manufacturing defects.`;
  }

  specifications.push({
    label: "Warranty",
    value: warrantyText,
    href: "/warranty-policy",
    linkText: "Terms & Conditions apply.",
  });

  // 3. Clean DB bullets (if any)
  const bullets = Array.isArray(input.bullets)
    ? input.bullets
        .map((b) => cleanValue(b))
        .filter((b) => b.length > 2)
    : [];

  return {
    profile,
    description,
    specifications,
    bullets,
  };
}
