"use client";

import Link from "next/link";

interface RNSupportSectionProps {
  data?: {
    visible?: boolean;
    cards?: Array<{
      title: string;
      description: string;
      cta: string;
      href: string;
      image: string;
      overlay?: string;
    }>;
  };
}

const DEFAULT_DEALER_IMG = "/uploads/support/store-locator.webp?v=3";
const DEFAULT_CARE_IMG = "/uploads/support/rn-care.webp?v=3";

const DEFAULT_DEALER_OVERLAY =
  "linear-gradient(90deg, rgba(0,0,0,0.82) 0%, rgba(0,0,0,0.58) 28%, rgba(0,0,0,0.14) 60%, rgba(0,0,0,0.06) 100%)";
const DEFAULT_CARE_OVERLAY =
  "linear-gradient(90deg, rgba(0,0,0,0.84) 0%, rgba(0,0,0,0.7) 34%, rgba(0,0,0,0.2) 68%, rgba(0,0,0,0.08) 100%)";

export default function RNSupportSection({ data }: RNSupportSectionProps) {
  const isVisible = data?.visible !== false;

  const defaultCards = [
    {
      title: "Become a Dealer",
      description:
        "Join our pan-India network and partner with India's trusted bath fittings manufacturer.",
      cta: "Apply Now",
      href: "/business-user-registration",
      image: DEFAULT_DEALER_IMG,
      overlay: DEFAULT_DEALER_OVERLAY,
    },
    {
      title: "RN Care",
      description: "Expert support. Trusted service. Industry-leading warranty.",
      cta: "Let's Connect",
      href: "/contact-us",
      image: DEFAULT_CARE_IMG,
      overlay: DEFAULT_CARE_OVERLAY,
    },
  ];

  const rawCards =
    data?.cards && Array.isArray(data.cards) && data.cards.length > 0
      ? data.cards
      : defaultCards;

  const cardsList = rawCards
    .filter((c: any) => Boolean(c.title))
    .map((c: any) => {
      const isStoreLocator =
        c.title?.toLowerCase().includes("store") ||
        c.href === "/store-locator" ||
        c.cta?.toLowerCase().includes("store");

      const isDealerCard =
        isStoreLocator ||
        /dealer|distributor|channel\s*partner/i.test(String(c.title || "")) ||
        c.href === "/business-user-registration";

      const isCareCard =
        !isDealerCard && String(c.title || "").toLowerCase().includes("care");

      const title = isDealerCard ? "Become a Dealer" : String(c.title || "");
      const description = isDealerCard
        ? "Join our pan-India network and partner with India's trusted bath fittings manufacturer."
        : c.description;
      const cta = isDealerCard ? "Apply Now" : c.cta;
      const href = isDealerCard
        ? "/business-user-registration"
        : c.href && c.href !== "#" && c.href !== "/store-locator"
        ? c.href
        : isCareCard
        ? "/contact-us"
        : "/business-user-registration";

      const fallbackImg = isCareCard ? DEFAULT_CARE_IMG : DEFAULT_DEALER_IMG;
      const rawImg = String(c.image || "").trim();
      const resolvedImage =
        !rawImg ||
        rawImg.includes("jaquar.com") ||
        rawImg.includes("localhost") ||
        rawImg === "/uploads/support/rn-care.webp" ||
        rawImg === "/uploads/support/rn-care.webp?v=2" ||
        rawImg === "/uploads/support/store-locator.webp" ||
        rawImg === "/uploads/support/store-locator.webp?v=2"
          ? fallbackImg
          : rawImg;

      return {
        ...c,
        title,
        description,
        cta,
        href,
        isCareCard,
        fallbackImg,
        image: resolvedImage,
        overlay:
          c.overlay || (isCareCard ? DEFAULT_CARE_OVERLAY : DEFAULT_DEALER_OVERLAY),
      };
    });

  if (!isVisible || cardsList.length === 0) return null;

  return (
    <section
      data-header-theme="dark"
      className="rn-support-section"
      style={{
        position: "relative",
        width: "100%",
        background: "#000000",
        boxSizing: "border-box",
        overflow: "hidden",
      }}
      aria-label="Become a Dealer and RN Care"
    >
      <style>{`
        .rn-support-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          width: 100%;
          background: #050505;
          overflow: hidden;
        }
        .rn-support-card {
          position: relative;
          display: flex;
          align-items: flex-end;
          padding: 0;
          width: 100%;
          aspect-ratio: 3 / 2;
          min-height: 360px;
          overflow: hidden;
          text-decoration: none;
          color: #FFFFFF;
          background: #090D12;
          isolation: isolate;
        }
        .rn-support-card__img {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: 60% 20%;
          display: block;
          z-index: 1;
          pointer-events: none;
          transition: transform 0.65s cubic-bezier(0.16, 1, 0.3, 1);
          transform: translate3d(0, 0, 0);
          -webkit-transform: translate3d(0, 0, 0);
          backface-visibility: hidden;
          -webkit-backface-visibility: hidden;
        }
        .rn-support-card--care .rn-support-card__img {
          object-position: 78% 15%;
        }
        .rn-support-card:hover .rn-support-card__img {
          transform: scale(1.03);
        }
        .rn-support-card__overlay {
          position: absolute;
          inset: 0;
          z-index: 2;
          pointer-events: none;
        }
        @media (min-width: 1025px) {
          .rn-support-section {
            height: 100vh;
            min-height: 620px;
            display: flex;
            align-items: stretch;
            justify-content: center;
            background: #141414 !important;
            padding: 86px 18px 18px;
          }
          .rn-support-grid {
            width: 100%;
            height: 100%;
            max-width: none;
            margin: 0;
          }
          .rn-support-card {
            aspect-ratio: auto;
            height: 100%;
            min-height: 0;
          }
          .rn-support-content {
            max-width: 420px;
            padding: 0 clamp(32px, 4vw, 64px) clamp(38px, 5.5vh, 68px);
          }
        }
        .rn-support-card + .rn-support-card {
          border-left: 1px solid rgba(255,255,255,0.06);
        }
        .rn-support-content {
          position: relative;
          z-index: 3;
          width: 100%;
          max-width: 360px;
          padding: 0 clamp(28px, 3.2vw, 56px) clamp(28px, 3.2vw, 52px);
        }
        .rn-support-title {
          margin: 0 0 14px;
          font-family: 'Manrope', Helvetica, Arial, sans-serif;
          font-size: clamp(28px, 3.1vw, 52px);
          font-weight: 400;
          line-height: 1.06;
          letter-spacing: -0.03em;
          color: #FFFFFF;
        }
        .rn-support-description {
          margin: 0 0 22px;
          max-width: 260px;
          font-family: 'Manrope', Helvetica, Arial, sans-serif;
          font-size: clamp(13.5px, 1.05vw, 15px);
          font-weight: 400;
          line-height: 1.5;
          color: rgba(255,255,255,0.92);
        }
        .rn-support-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-height: 44px;
          padding: 0 22px;
          border: 1px solid rgba(255,255,255,0.38);
          border-radius: 999px;
          font-family: 'Manrope', Helvetica, Arial, sans-serif;
          font-size: 15px;
          font-weight: 600;
          line-height: 1;
          color: #FFFFFF;
          background: rgba(10,10,10,0.34);
          transition: background 0.25s ease, border-color 0.25s ease, transform 0.25s ease;
        }
        .rn-support-card:hover .rn-support-button {
          background: rgba(255,255,255,0.12);
          border-color: rgba(255,255,255,0.62);
          transform: translateY(-1px);
        }
        @media (max-width: 1024px) and (min-width: 769px) {
          .rn-support-section {
            background: #141414 !important;
            padding: 18px !important;
          }
          .rn-support-content {
            padding: 0 28px 28px;
          }
          .rn-support-card {
            aspect-ratio: 4 / 3;
            min-height: 340px;
          }
        }
        @media (max-width: 768px) {
          .rn-support-section {
            min-height: auto !important;
            padding: 16px !important;
          }
          .rn-support-grid {
            grid-template-columns: 1fr;
            min-height: auto;
          }
          .rn-support-card {
            aspect-ratio: 3 / 2;
            min-height: 340px;
          }
          .rn-support-card--care .rn-support-card__img {
            object-position: 72% 20%;
          }
          .rn-support-card + .rn-support-card {
            border-left: none;
            border-top: 1px solid rgba(255,255,255,0.06);
          }
          .rn-support-content {
            max-width: 100%;
            padding: 0 24px 28px;
          }
          .rn-support-title {
            font-size: 32px;
          }
          .rn-support-description {
            max-width: 280px;
            margin-bottom: 20px;
          }
        }
      `}</style>

      <div className="rn-support-grid">
        {cardsList.map((card) => {
          const targetHref = card.href || "/business-user-registration";

          return (
            <Link
              key={card.title}
              href={targetHref}
              className={`rn-support-card${card.isCareCard ? " rn-support-card--care" : ""}`}
            >
              {/* Real <img> at positive z-index so Safari, Chrome, mobile & all devices ALWAYS render both images reliably */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={card.image}
                alt={card.title}
                loading="eager"
                decoding="async"
                className="rn-support-card__img"
                onError={(e) => {
                  const target = e.currentTarget;
                  if (!target.dataset.fallbackApplied) {
                    target.dataset.fallbackApplied = "1";
                    target.src = card.fallbackImg;
                  }
                }}
              />
              <div
                aria-hidden="true"
                className="rn-support-card__overlay"
                style={{ background: card.overlay }}
              />
              <div className="rn-support-content">
                <h2 className="rn-support-title">{card.title}</h2>
                <p className="rn-support-description">{card.description}</p>
                <span className="rn-support-button">{card.cta}</span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
