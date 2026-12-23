"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Search, Loader2 } from "lucide-react";
import { getCachedCategories, getCachedSubcategories } from "@/utils/catalogueCache";

interface RNSearchBarProps {
  isDarkBg?: boolean;
}

const DEFAULT_SEARCH_PHRASES = [
  "Sanitaryware ranging from 1000 to 15000 rupees",
  "Shower panel for bathroom",
  "Overhead showers in square shape in black",
  "Suggest basin mixer below 5000 rupees",
  "CP Faucets ranging from 1000 to 5000 rupees",
  "Single lever basin mixer in black chrome",
  "Suggest pillar cock below 2000 rupees",
  "Concealed shower diverter for bathroom",
  "Overhead showers in round shape in rose gold",
  "2 in 1 bib cock with flange for bathroom",
];

// Comprehensive keyword & multi-word phrase dictionary (RN Valves catalogue taxonomy)
const PRESET_KEYWORDS = [
  "sanitaryware ranging from 1000 to 15000 rupees",
  "sanitaryware ranging from 6000 to 20000 rupees",
  "shower panel for bathroom",
  "overhead showers in square shape in black",
  "overhead showers in round shape in black chrome",
  "overhead showers in square shape in rose gold",
  "suggest basin mixer below 5000 rupees",
  "suggest pillar cock below 2000 rupees",
  "suggest concealed diverter below 4000 rupees",
  "cp faucets ranging from 1000 to 5000 rupees",
  "ptmt faucets ranging from 200 to 1500 rupees",
  "single lever basin mixer in black chrome",
  "shower",
  "showers",
  "shower arm",
  "shower tray",
  "shower mixer",
  "shower panel",
  "shower basket",
  "shower enclosures",
  "shower accessories",
  "shower wall mounted",
  "shower concealed type",
  "overhead shower",
  "overhead shower black chrome",
  "overhead shower rose gold",
  "hand shower",
  "hand shower with hook",
  "body jet shower",
  "rain shower",
  "faucet",
  "faucets",
  "faucet for bathroom",
  "faucet accessories",
  "faucet single lever",
  "faucet wall mounted",
  "basin faucet",
  "sink faucet",
  "diverter",
  "diverters",
  "divertor spout",
  "divertor with flange",
  "concealed divertor",
  "2 way hi-flow concealed diverter",
  "hi-flow divertor",
  "single lever divertor",
  "pillar cock",
  "pillar cock tall body",
  "pillar cock foam flow",
  "pillar cock black chrome",
  "pillar cock rose gold",
  "pillar cock brushed golden",
  "pillar cock marble finish",
  "pillar cock ptmt",
  "basin mixer",
  "single lever basin mixer",
  "tall body basin mixer",
  "wall mounted basin mixer",
  "basin mixer black chrome",
  "basin mixer rose gold",
  "angle valve",
  "angle cock",
  "2 in 1 angle cock with flange",
  "two way angle valve",
  "bib cock",
  "bib cock with flange",
  "2 in 1 bib cock with flange",
  "bib cock two in one",
  "bib cock foam flow",
  "bib cock black chrome",
  "health faucet",
  "health faucet with hook",
  "abs health faucet",
  "ptmt health faucet set",
  "spout",
  "plain spout",
  "button spout",
  "spout with wall flange",
  "stop cock",
  "concealed stop cock",
  "flush valve",
  "flush cock",
  "ball valve",
  "forged brass ball valve",
  "bath accessories set",
  "waste coupling",
  "bottle trap",
  "marble finish",
  "black chrome",
  "rose gold",
  "brushed golden",
];

const COMPETITOR_BRANDS_CLIENT_REGEX =
  /\b(jaquar|jaguar|jaguare|hindware|kohler|cera|parryware|grohe|essco|jal|kerovit|roca|toto|somany|johnson)\b/gi;

function sanitizeRnBrandClient(raw: string): string {
  return String(raw || "")
    .replace(COMPETITOR_BRANDS_CLIENT_REGEX, "rn")
    .replace(/\brn\s+rn\b/gi, "rn")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Ultra-fast (<2ms) multi-word phrase matcher & ranker across the 7,398-product corpus
 */
function rankMultiWordPhrases(query: string, corpus: string[], limit = 8): string[] {
  const cleanQ = query
    .toLowerCase()
    .replace(/[^a-z0-9\s-&/]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!cleanQ) return [];

  const words = cleanQ.split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];

  const scored: Array<{ phrase: string; score: number }> = [];

  for (const phrase of corpus) {
    if (phrase === cleanQ) {
      scored.push({ phrase, score: 130 });
      continue;
    }
    if (phrase.startsWith(cleanQ)) {
      scored.push({ phrase, score: 105 - Math.min(20, phrase.length * 0.2) });
      continue;
    }
    if (phrase.includes(` ${cleanQ}`)) {
      scored.push({ phrase, score: 88 - Math.min(20, phrase.length * 0.2) });
      continue;
    }
    if (words.length > 1) {
      const allPresent = words.every((w) => phrase.includes(w));
      if (allPresent) {
        const startsWithFirst = phrase.startsWith(words[0]) ? 14 : 0;
        const wordBoundaryBonus = words.every(
          (w) => phrase.startsWith(w) || phrase.includes(` ${w}`)
        )
          ? 8
          : 0;
        scored.push({
          phrase,
          score: 68 + startsWithFirst + wordBoundaryBonus - Math.min(20, phrase.length * 0.15),
        });
      }
    } else if (phrase.includes(cleanQ)) {
      scored.push({ phrase, score: 52 - Math.min(20, phrase.length * 0.2) });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.phrase);
}

export default function RNSearchBar({ isDarkBg = false }: RNSearchBarProps) {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  // Dynamic phrase list for typewriter + full 7,398-product phrase corpus for <2ms matching
  const [searchPhrases, setSearchPhrases] = useState<string[]>(DEFAULT_SEARCH_PHRASES);
  const [serverCorpus, setServerCorpus] = useState<string[]>([]);

  // Auto-typing placeholder animation
  const [placeholder, setPlaceholder] = useState("");
  const [wordIdx, setWordIdx] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  // Load 7,398-product phrase corpus & typewriter phrases from Redis-backed API once on mount
  useEffect(() => {
    let mounted = true;
    try {
      const cachedRaw = sessionStorage.getItem("rn_phrase_corpus_v4");
      if (cachedRaw) {
        const parsed = JSON.parse(cachedRaw);
        if (Array.isArray(parsed?.corpus) && parsed.corpus.length > 0) {
          setServerCorpus(parsed.corpus);
        }
        if (Array.isArray(parsed?.phrases) && parsed.phrases.length > 0) {
          setSearchPhrases(parsed.phrases);
        }
      }
    } catch {}

    fetch("/api/search/phrases")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!mounted || !data) return;
        if (Array.isArray(data.phrases) && data.phrases.length > 0) {
          const normalized = data.phrases.map((p: string) =>
            String(p || "").replace(/^Search for\s+/i, "").replace(/\.{3}$/, "").trim()
          );
          setSearchPhrases(normalized);
        }
        if (Array.isArray(data.corpus) && data.corpus.length > 0) {
          setServerCorpus(data.corpus);
          try {
            sessionStorage.setItem(
              "rn_phrase_corpus_v4",
              JSON.stringify({ phrases: data.phrases, corpus: data.corpus })
            );
          } catch {}
        }
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  // Combined in-memory corpus: 7,398-product server corpus + Redis cached categories/subcategories + presets
  const fullPhraseCorpus = useMemo(() => {
    const cachedCats = (getCachedCategories() || [])
      .map((c) => c.name?.toLowerCase().trim())
      .filter((n): n is string => Boolean(n));
    const cachedSubs = (getCachedSubcategories() || [])
      .map((s) => s.name?.toLowerCase().trim())
      .filter((n): n is string => Boolean(n));

    return Array.from(
      new Set([...PRESET_KEYWORDS, ...cachedSubs, ...cachedCats, ...serverCorpus])
    );
  }, [serverCorpus]);

  // Rock-solid single-timer typewriter loop (never stalls on API phrase refresh or focus/blur)
  useEffect(() => {
    if (query.length > 0 || searchPhrases.length === 0) return;

    const currentPhrase =
      searchPhrases[wordIdx % searchPhrases.length] || DEFAULT_SEARCH_PHRASES[0];

    let delay = isDeleting ? 26 : 58;
    if (!isDeleting && placeholder.length >= currentPhrase.length) {
      // Finished typing current phrase -> pause 1.8s, then begin deleting
      const pauseTimer = setTimeout(() => setIsDeleting(true), 1800);
      return () => clearTimeout(pauseTimer);
    }

    if (isDeleting && placeholder.length === 0) {
      // Finished deleting -> move to next phrase immediately after brief 240ms beat
      const nextTimer = setTimeout(() => {
        setIsDeleting(false);
        setWordIdx((prev) => (prev + 1) % searchPhrases.length);
      }, 240);
      return () => clearTimeout(nextTimer);
    }

    const timer = setTimeout(() => {
      if (!isDeleting) {
        setPlaceholder(currentPhrase.substring(0, placeholder.length + 1));
      } else {
        setPlaceholder(currentPhrase.substring(0, Math.max(0, placeholder.length - 1)));
      }
    }, delay);

    return () => clearTimeout(timer);
  }, [placeholder, isDeleting, wordIdx, query, searchPhrases]);

  // Click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Fetch & filter suggestions dynamically (<2ms local multi-word phrase engine + live product/AI fallback)
  useEffect(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) {
      setSuggestions([]);
      setLoading(false);
      return;
    }

    // 1. Instant <2ms multi-word phrase matching across the 7,398-product corpus
    const instantMatches = rankMultiWordPhrases(trimmed, fullPhraseCorpus, 8);
    setSuggestions(instantMatches);

    // Only hit the network if instant local matches have <6 results
    if (instantMatches.length >= 6) {
      setLoading(false);
      return;
    }

    setLoading(true);
    const controller = new AbortController();
    const delayDebounce = setTimeout(async () => {
      try {
        const [prodRes, aiRes] = await Promise.allSettled([
          fetch(`/api/products?q=${encodeURIComponent(trimmed)}&limit=6`, {
            signal: controller.signal,
          }),
          trimmed.length >= 2
            ? fetch(`/api/search/phrases?q=${encodeURIComponent(trimmed)}`, {
                signal: controller.signal,
              })
            : Promise.resolve(null),
        ]);

        if (controller.signal.aborted) return;

        let apiMatches: string[] = [];
        if (prodRes.status === "fulfilled" && prodRes.value && prodRes.value.ok) {
          const data = await prodRes.value.json();
          const prods = Array.isArray(data) ? data : data.products || [];
          apiMatches = prods
            .map((p: any) => p.name?.toLowerCase().trim())
            .filter(Boolean);
        }

        let aiMatches: string[] = [];
        if (aiRes.status === "fulfilled" && aiRes.value && aiRes.value.ok) {
          const aiData = await aiRes.value.json();
          if (Array.isArray(aiData?.suggestions)) {
            aiMatches = aiData.suggestions
              .map((s: any) => String(s || "").toLowerCase().trim())
              .filter(Boolean);
          }
        }

        const combined = Array.from(
          new Set(
            [...instantMatches, ...apiMatches, ...aiMatches]
              .map((s) => sanitizeRnBrandClient(s))
              .filter(Boolean)
          )
        ).slice(0, 8);

        setSuggestions(combined);
      } catch (err: any) {
        if (err?.name !== "AbortError") {
          console.error("Search suggestions error:", err);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 180);

    return () => {
      clearTimeout(delayDebounce);
      controller.abort();
    };
  }, [query, fullPhraseCorpus]);

  const handleSelectSuggestion = (term: string) => {
    setQuery(term);
    setIsOpen(false);
    router.push(`/faucets/all?search=${encodeURIComponent(term)}`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setIsOpen(false);
    router.push(`/faucets/all?search=${encodeURIComponent(query.trim())}`);
  };

  // Highlights matched query words inside each phrase suggestion
  const renderHighlightedPhrase = (phrase: string) => {
    const words = query
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length >= 2);
    if (words.length === 0) return phrase;

    const escaped = words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    const regex = new RegExp(`(${escaped.join("|")})`, "gi");
    const parts = phrase.split(regex);

    return parts.map((part, i) =>
      words.some((w) => w === part.toLowerCase()) ? (
        <strong key={i} style={{ fontWeight: 700, color: "#0f172a" }}>
          {part}
        </strong>
      ) : (
        <span key={i}>{part}</span>
      )
    );
  };

  const inputBorder = isDarkBg ? "rgba(255, 255, 255, 0.28)" : "#cbd5e1";
  // Translucent dark tint without backdrop-filter over hero <video> prevents macOS Metal
  // compositor flicker caused by the animated Santa GIF forcing 12fps backdrop re-sampling.
  const inputBg = isDarkBg ? "rgba(8, 15, 28, 0.42)" : "#FFFFFF";
  const textColor = isDarkBg ? "#FFFFFF" : "#1e293b";
  const iconColor = isDarkBg ? "rgba(255, 255, 255, 0.8)" : "#64748b";

  return (
    <div
      ref={containerRef}
      style={{
        position: "relative",
        width: "clamp(190px, 23vw, 450px)",
        maxWidth: "450px",
        minWidth: "180px",
        fontFamily: "'Manrope', system-ui, sans-serif",
      }}
      className="rn-search-container"
    >
      {/* Search Input Form (Pill Shape) */}
      <form onSubmit={handleSubmit} style={{ position: "relative", width: "100%", margin: 0 }}>
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            if (!isOpen) setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          placeholder={placeholder || "Search for products..."}
          aria-label="Search products"
          className={!query ? "rn-search-input-with-santa" : "rn-search-input-plain"}
          style={{
            width: "100%",
            height: "38px",
            borderRadius: "9999px",
            border: `1.5px solid ${inputBorder}`,
            background: inputBg,
            color: textColor,
            paddingLeft: "16px",
            paddingRight: !query ? "108px" : "40px",
            fontSize: "13.5px",
            fontWeight: 400,
            outline: "none",
            boxSizing: "border-box",
            transition: "background-color 0.25s ease, border-color 0.25s ease, color 0.25s ease, box-shadow 0.25s ease",
            backdropFilter: "none",
            WebkitBackdropFilter: "none",
            boxShadow: isOpen ? "0 4px 16px rgba(0,0,0,0.08)" : "none",
          }}
        />

        {/* Mini Transparent Dancing Santa DJ GIF inside Search Pill (hides while typing) */}
        {!query && (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src="/festive/santa-dj-mini.gif"
            alt=""
            aria-hidden="true"
            width={228}
            height={84}
            loading="lazy"
            decoding="async"
            className="rn-search-santa-gif"
            style={{
              position: "absolute",
              right: "36px",
              top: "50%",
              transform: "translateY(-50%)",
              height: "24px",
              width: "auto",
              aspectRatio: "228 / 84",
              objectFit: "contain",
              pointerEvents: "none",
              userSelect: "none",
              zIndex: 2,
            }}
          />
        )}

        {/* Search Icon / Loader */}
        <button
          type="submit"
          aria-label="Submit search"
          style={{
            position: "absolute",
            right: "14px",
            top: "50%",
            transform: "translateY(-50%)",
            background: "transparent",
            border: "none",
            padding: 0,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: iconColor,
          }}
        >
          {loading ? (
            <Loader2 size={19} className="animate-spin" />
          ) : (
            <Search size={19} strokeWidth={1.8} />
          )}
        </button>
      </form>

      {/* Autocomplete Dropdown List Attached Directly Below */}
      {isOpen && suggestions.length > 0 && (
        <div
          style={{
            position: "absolute",
            top: "calc(100% + 4px)",
            left: 0,
            width: "100%",
            minWidth: "100%",
            backgroundColor: "#FFFFFF",
            borderRadius: "0 0 8px 8px",
            boxShadow: "0 12px 30px rgba(0, 0, 0, 0.14)",
            border: "1px solid #e5e7eb",
            borderTop: "none",
            zIndex: 99999,
            overflow: "hidden",
            animation: "fadeInDropdown 0.15s ease",
          }}
        >
          <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
            {suggestions.map((item, idx) => (
              <li
                key={idx}
                style={{
                  borderBottom: idx < suggestions.length - 1 ? "1px solid #f1f5f9" : "none",
                }}
              >
                <button
                  type="button"
                  onClick={() => handleSelectSuggestion(item)}
                  style={{
                    width: "100%",
                    textAlign: "left",
                    padding: "11px 20px",
                    background: "transparent",
                    border: "none",
                    cursor: "pointer",
                    fontSize: "14px",
                    color: "#334155",
                    fontWeight: 400,
                    textTransform: "lowercase",
                    display: "block",
                    fontFamily: "inherit",
                    transition: "background-color 0.15s ease, color 0.15s ease, padding-left 0.15s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = "#f8fafc";
                    e.currentTarget.style.color = "#0f172a";
                    e.currentTarget.style.paddingLeft = "24px";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = "transparent";
                    e.currentTarget.style.color = "#334155";
                    e.currentTarget.style.paddingLeft = "20px";
                  }}
                >
                  {renderHighlightedPhrase(item)}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <style>{`
        .rn-search-input-with-santa {
          padding-right: 108px;
        }
        .rn-search-input-plain {
          padding-right: 40px;
        }
        .rn-search-santa-gif {
          position: absolute;
          right: 36px;
          top: 50%;
          transform: translateY(-50%);
          height: 24px;
          width: auto;
          aspect-ratio: 228 / 84;
          object-fit: contain;
          pointer-events: none;
          user-select: none;
          z-index: 2;
        }
        @media (max-width: 1120px) {
          .rn-search-santa-gif {
            display: none !important;
          }
          .rn-search-input-with-santa {
            padding-right: 40px !important;
          }
        }
        @keyframes fadeInDropdown {
          from {
            opacity: 0;
            transform: translateY(-4px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}