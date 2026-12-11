"use client";

import React from "react";
import ReactDOM from "react-dom";
import { useTranslation } from "./translation-context";
import { ProtectedEmail, openMail } from "./protected-email";
import { Arrow, ArrowOut, PoolTableHero, ScrollCue } from "./visuals";
import { TablePlanTable } from "./table-plan/TablePlan";
import DOMPurify from "dompurify";

/* Sections — broken down for maintainability */

export const Nav = () => {
  const { t } = useTranslation();
  const [scrolled, setScrolled] = React.useState(false);
  const [isHome, setIsHome] = React.useState(false);
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setIsHome(window.location.pathname === "/");
    setMounted(true);
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  React.useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    document.body.classList.toggle("nav-menu-open", menuOpen);
    return () => {
      document.body.style.overflow = "";
      document.body.classList.remove("nav-menu-open");
    };
  }, [menuOpen]);

  const navLink = (anchor) => isHome ? anchor : `/${anchor}`;

  const handleNavClick = (e, anchor) => {
    setMenuOpen(false);
    if (!isHome) return;
    e.preventDefault();
    document.querySelector(anchor)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      <nav className={`nav ${scrolled ? "scrolled" : ""}`}>
        <a href={isHome ? "#top" : "/"} className="nav-logo" onClick={() => setMenuOpen(false)}>
          <img
            src="/images/bcf-wappen.png"
            alt="BC Frankfurt 1912"
            style={{ width: 40, height: 40, objectFit: "contain", filter: "drop-shadow(0 0 12px rgba(153, 229, 153,0.25))" }}
          />
          <span>BC Frankfurt <em style={{ fontStyle: "italic", color: "var(--brass-500)", fontWeight: 400 }}>1912</em> e.V.</span>
        </a>
        <ul className="nav-links">
          <li><a href={navLink("#news")} onClick={e => handleNavClick(e, "#news")}>News</a></li>
          <li><a href={navLink("#kalender")} onClick={e => handleNavClick(e, "#kalender")}>{t("nav.games")}</a></li>
          <li><a href={navLink("#disciplines")} onClick={e => handleNavClick(e, "#disciplines")}>{t("nav.disciplines")}</a></li>
          <li><a href={navLink("#experience")} onClick={e => handleNavClick(e, "#experience")}>{t("nav.experience")}</a></li>
          <li><a href={navLink("#contact")} onClick={e => handleNavClick(e, "#contact")}>{t("nav.visit")}</a></li>
        </ul>
        <div className="nav-cta">
          <LangPicker />
          <a href="/mitgliedschaft" className="btn btn-brass nav-member-btn" style={{ padding: "10px 20px", fontSize: 12 }}>
            {t("nav.becomeMember")}
          </a>
        </div>
        <button
          className={`nav-burger${menuOpen ? " open" : ""}`}
          onClick={() => setMenuOpen(o => !o)}
          aria-label={menuOpen ? "Menü schließen" : "Menü öffnen"}
        >
          <span /><span />
        </button>
      </nav>

      {mounted && ReactDOM.createPortal(
        <>
          <div className={`nav-blur-overlay${menuOpen ? " open" : ""}`} onClick={() => setMenuOpen(false)} />
          <div className={`nav-mobile-menu${menuOpen ? " open" : ""}`} aria-hidden={!menuOpen}>
            <ul>
              <li><a href={navLink("#news")} onClick={e => handleNavClick(e, "#news")}>News</a></li>
              <li><a href={navLink("#kalender")} onClick={e => handleNavClick(e, "#kalender")}>{t("nav.games")}</a></li>
              <li><a href={navLink("#disciplines")} onClick={e => handleNavClick(e, "#disciplines")}>{t("nav.disciplines")}</a></li>
              <li><a href={navLink("#experience")} onClick={e => handleNavClick(e, "#experience")}>{t("nav.experience")}</a></li>
              <li><a href={navLink("#contact")} onClick={e => handleNavClick(e, "#contact")}>{t("nav.visit")}</a></li>
              <li className="nav-mobile-member"><a href="/mitgliedschaft" onClick={() => setMenuOpen(false)}>{t("nav.becomeMember")}</a></li>
            </ul>
            <div className="nav-mobile-footer">
              <LangPicker />
            </div>
          </div>
        </>,
        document.body
      )}
    </>
  );
};


/* Round SVG flag for the language toggle. Emoji flags don't render on Windows
   (they show as letters), so the flags are drawn as SVG. */
const LangFlag = ({ lang }) => {
  const id = React.useId();
  const clip = `flag-clip-${id}`;
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" style={{ display: "block", borderRadius: "50%", boxShadow: "0 0 0 1px rgba(255,255,255,0.2)", filter: "saturate(0.55) brightness(0.9)" }}>
      <clipPath id={clip}><circle cx="8" cy="8" r="8" /></clipPath>
      {lang === "DE" ? (
        <g clipPath={`url(#${clip})`}>
          <rect width="16" height="5.4" fill="#000" />
          <rect y="5.33" width="16" height="5.4" fill="#DD0000" />
          <rect y="10.66" width="16" height="5.4" fill="#FFCE00" />
        </g>
      ) : (
        <g clipPath={`url(#${clip})`}>
          <svg x="0" y="0" width="16" height="16" viewBox="15 0 30 30" preserveAspectRatio="xMidYMid slice">
            <rect width="60" height="30" fill="#012169" />
            <path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" strokeWidth="6" />
            <path d="M0,0 L60,30 M60,0 L0,30" stroke="#C8102E" strokeWidth="2" />
            <path d="M30,0 v30 M0,15 h60" stroke="#fff" strokeWidth="10" />
            <path d="M30,0 v30 M0,15 h60" stroke="#C8102E" strokeWidth="6" />
          </svg>
        </g>
      )}
    </svg>
  );
};

export const LangPicker = () => {
  const { lang, setLang } = useTranslation();

  const toggle = () => setLang(lang === "DE" ? "EN" : "DE");

  return (
    <button
      onClick={toggle}
      style={{
        height: 36, padding: "0 12px", borderRadius: 18,
        border: "1px solid var(--ink-300)",
        background: "transparent",
        color: "var(--bone-300)",
        cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
        fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.1em",
        transition: "border-color 0.2s, color 0.2s",
        overflow: "hidden",
      }}
      onMouseEnter={e => { e.currentTarget.style.borderColor = "var(--brass-500)"; e.currentTarget.style.color = "var(--brass-500)"; }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--ink-300)"; e.currentTarget.style.color = "var(--bone-300)"; }}
      aria-label="Toggle language"
    >
      <span key={lang} style={{ animation: "lang-flip 0.3s var(--ease-out) both", display: "inline-flex", alignItems: "center", gap: 6 }}>
        <LangFlag lang={lang} />
        {lang}
      </span>
    </button>
  );
};

function useCountUp(target, duration = 2400, suffix = "") {
  const [display, setDisplay] = React.useState("0" + suffix);
  const ref = React.useRef(null);
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      obs.disconnect();
      const start = performance.now();
      const tick = (now) => {
        const p = Math.min((now - start) / duration, 1);
        const ease = Math.pow(Math.sin(p * Math.PI / 2), 0.45);
        setDisplay(Math.round(ease * target) + suffix);
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, { threshold: 0.5 });
    obs.observe(el);
    return () => obs.disconnect();
  }, [target, duration, suffix]);
  return [display, ref];
}

export const Hero = ({ images = [] }) => {
  const { t, lang } = useTranslation();
  const [parallax, setParallax] = React.useState(0);
  const [slideIndex, setSlideIndex] = React.useState(0);
  const [jahre, jahreRef] = useCountUp(114, 2200);
  const [disziplinen, disziplinenRef] = useCountUp(3, 1400);
  const [mitglieder, mitgliederRef] = useCountUp(150, 2600, "+");
  React.useEffect(() => {
    const onScroll = () => setParallax(window.scrollY * 0.5);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  React.useEffect(() => {
    if (images.length < 2) return;
    const id = setInterval(() => setSlideIndex(i => (i + 1) % images.length), 6000);
    return () => clearInterval(id);
  }, [images.length]);

  return (
    <section className="hero felt-texture grain" id="top" style={{ borderBottom: "1px solid var(--ink-300)" }}>
      <div className="hero-table-bg" style={{
        transform: `translateY(${parallax * 0.5}px) scale(${1 + parallax * 0.0003})`,
        opacity: Math.max(0.2, 0.85 - parallax * 0.003),
      }}>
        {images.length > 0 ? images.map((img, i) => (
          <img key={img.id ?? i} src={img.bild_url} alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "center", opacity: i === slideIndex ? 1 : 0, transition: "opacity 1.5s ease" }} />
        )) : <PoolTableHero />}
      </div>
      <div className="hero-vignette" />

      <div className="container hero-content">
        <div className="hero-mark reveal in-view">
          <div style={{ width: 40, height: 1, background: "var(--brass-500)" }} />
          <span className="eyebrow">{t("hero.eyebrow")}</span>
        </div>

        <h1 className="hero-title reveal in-view delay-1" dangerouslySetInnerHTML={{ __html: t("hero.title") }} />

        <p className="hero-subtitle reveal in-view delay-2">
          {t("hero.subtitle")}
        </p>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingBottom: 32, borderBottom: "1px solid rgba(255,255,255,0.1)" }}>
          <div className="hero-cta reveal in-view delay-3">
            <a href="#news" className="btn btn-brass">
              News Board <ArrowOut />
            </a>
            <a href="#gallery" className="btn btn-ghost">
              {lang === "DE" ? "Galerie" : "Gallery"} <Arrow />
            </a>
          </div>

          <div className="hero-stats reveal in-view delay-4">
          <div ref={jahreRef}>
            <div className="hero-stat-num">{jahre}</div>
            <div className="hero-stat-label">{t("hero.stat.jahre")}</div>
          </div>
          <div ref={disziplinenRef}>
            <div className="hero-stat-num">{disziplinen}</div>
            <div className="hero-stat-label">{t("hero.stat.disziplinen")}</div>
          </div>
          <div ref={mitgliederRef}>
            <div className="hero-stat-num">{mitglieder}</div>
            <div className="hero-stat-label">{t("hero.stat.mitglieder")}</div>
          </div>
        </div>
        </div>
      </div>

      <ScrollCue />
    </section>
  );
};

export const Marquee = () => {
  const { lang } = useTranslation();
  const words = lang === "DE"
    ? ["Billard", "Leidenschaft", "Snooker", "Training", "Karambol", "Gemeinschaft", "Liga", "Tradition", "Förderung"]
    : ["Pool", "Passion", "Snooker", "Training", "Karambol", "Friends", "League", "Tradition", "Coaching"];

  const wordElements = words.map((word, i) => (
    <React.Fragment key={i}>
      {word} <span className="marquee-dot" />
    </React.Fragment>
  ));

  return (
    <div className="marquee">
      <div className="marquee-track">
        <div className="marquee-content">
          {wordElements}
          {wordElements}
          {wordElements}
          {wordElements}
          {wordElements}
        </div>
        <div className="marquee-content">
          {wordElements}
          {wordElements}
          {wordElements}
          {wordElements}
          {wordElements}
        </div>
      </div>
    </div>
  );
};

export const About = () => {
  const { t } = useTranslation();
  return (
  <section className="section" id="about">
    <div className="container">
      <div className="section-head reveal">
        <div>
          <div className="section-eyebrow-row">
            <span className="section-num">{t("about.num")}</span>
            <span className="section-divider" />
            <span className="eyebrow">{t("about.eyebrow")}</span>
          </div>
          <h2 className="section-title" style={{ marginTop: 24 }} dangerouslySetInnerHTML={{ __html: t("about.title") }} />
        </div>
        <p className="section-lede">
          {t("about.p1")}
        </p>
      </div>

      <div className="about-grid">
        <div className="about-narrative reveal">
          <p>{t("about.p2")}</p>
          <p>{t("about.p3")}</p>

          <div className="about-stats">
            <div className="about-stat">
              <div className="about-stat-num">1912</div>
              <div className="about-stat-label">Founded</div>
            </div>
            <div className="about-stat">
              <div className="about-stat-num">114</div>
              <div className="about-stat-label">Years active</div>
            </div>
            <div className="about-stat">
              <div className="about-stat-num">150+</div>
              <div className="about-stat-label">Members</div>
            </div>
            <div className="about-stat">
              <div className="about-stat-num">5</div>
              <div className="about-stat-label">League teams</div>
            </div>
          </div>
        </div>

        <div className="about-feature-image reveal delay-2">
          <img
            src="/images/vereinsheim.jpg"
            alt="BC Frankfurt clubhouse interior"
            style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", filter: "brightness(0.85) contrast(1.05) saturate(0.85)" }}
          />
        </div>
      </div>
    </div>
  </section>
)};

const getDisciplines = (t) => [
  {
    num: "01",
    name: "Pool",
    nameItalic: "Pool",
    desc: t("disc.pool.desc"),
    tables: t("disc.pool.tables"),
    size: t("disc.pool.size"),
    detail: t("disc.pool.detail"),
    tags: t("disc.pool.tags").split(","),
    rulesUrl: "https://www.billard-union.de",
    image: "/images/disciplines/pool.jpg",
  },
  {
    num: "02",
    name: "Karambol",
    nameItalic: "Karambol",
    desc: t("disc.karambol.desc"),
    tables: t("disc.karambol.tables"),
    size: t("disc.karambol.size"),
    detail: t("disc.karambol.detail"),
    tags: t("disc.karambol.tags").split(","),
    rulesUrl: "https://www.billard-union.de",
    image: "/images/disciplines/karambol.jpg",
  },
  {
    num: "03",
    name: "Snooker",
    nameItalic: "Snooker",
    desc: t("disc.snooker.desc"),
    tables: t("disc.snooker.tables"),
    size: t("disc.snooker.size"),
    detail: t("disc.snooker.detail"),
    tags: t("disc.snooker.tags").split(","),
    rulesUrl: "https://www.billard-union.de",
    image: "/images/disciplines/snooker.jpg",
  },
];

export const Disciplines = () => {
  const { t } = useTranslation();
  const [open, setOpen] = React.useState([]);
  const DISCIPLINES = getDisciplines(t);
  return (
    <section className="section disciplines felt-texture" id="disciplines">
      <div className="container">
        <div className="section-head reveal">
          <div>
            <div className="section-eyebrow-row">
              <span className="section-num">03</span>
              <span className="section-divider" />
              <span className="eyebrow">{t("disciplines.eyebrow")}</span>
            </div>
            <h2 className="section-title" style={{ marginTop: 24 }} dangerouslySetInnerHTML={{ __html: t("disciplines.pickGame") }} />
          </div>
          <p className="section-lede">
            {t("disciplines.fewClubs")}
          </p>
        </div>

        <div className="disc-cards reveal">
          {DISCIPLINES.map((d, i) => {
            const isOpen = open.includes(i);
            const toggle = () => setOpen(isOpen ? open.filter(idx => idx !== i) : [...open, i]);
            return (
              <div key={d.num} className={`disc-card ${isOpen ? "open" : ""}`}>
                <div className="disc-card-head" onClick={toggle}>
                  <div className="disc-card-img">
                    <img src={d.image} alt="" />
                  </div>
                  <div className="disc-card-body">
                    <div className="discipline-name"><em>{d.nameItalic}</em></div>
                    <div className="discipline-desc">{d.desc}</div>
                    <div className="discipline-meta">
                      <div className="discipline-meta-row">
                        <span className="discipline-meta-key">{t("disc.tables")}</span>
                        <span className="discipline-meta-val">{d.tables}</span>
                      </div>
                      <div className="discipline-meta-row">
                        <span className="discipline-meta-key">{t("disc.size")}</span>
                        <span className="discipline-meta-val">{d.size}</span>
                      </div>
                    </div>
                    <button type="button" className="discipline-arrow" aria-expanded={isOpen} onClick={e => { e.stopPropagation(); toggle(); }}>
                      {t("disciplines.whatIs").replace("{name}", d.name)}
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <polyline points="6 9 12 15 18 9" />
                      </svg>
                    </button>
                  </div>
                </div>

                <div className="disc-card-detail">
                  <div className="disc-card-detail-inner">
                    <div className="disc-info">
                      <div className="disc-info-main">
                        <div className="disc-info-label">{t("disciplines.info.explained")}</div>
                        <h4 className="disc-info-title">{t("disciplines.whatIs").replace("{name}", d.name)}</h4>
                        <p className="disc-info-text">{d.detail}</p>
                      </div>

                      <div className="disc-info-tiles">
                        <div className="disc-info-tile">
                          <div className="disc-info-label">{t("disciplines.info.variants")}</div>
                          <div className="discipline-tags" style={{ marginTop: 0 }}>
                            {d.tags.map(tag => (
                              <span key={tag} className="discipline-tag">{tag}</span>
                            ))}
                          </div>
                        </div>

                        <div className="disc-info-tile">
                          <div className="disc-info-label">{t("disciplines.info.atClub")}</div>
                          <div className="disc-info-facts">
                            <div><span>{t("disc.tables")}</span><strong>{d.tables}</strong></div>
                            <div><span>{t("disc.size")}</span><strong>{d.size}</strong></div>
                          </div>
                        </div>

                        <div className="disc-info-tile">
                          <div className="disc-info-label">{t("disciplines.info.rules")}</div>
                          <p className="disc-info-small">{t("disciplines.info.rulesText")}</p>
                          <a className="disc-info-link" href={d.rulesUrl} target="_blank" rel="noopener noreferrer">
                            {t("disciplines.info.rulesLink")} ↗
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Sportbetrieb CTA */}
        <div style={{ display: "flex", justifyContent: "center", paddingTop: 40 }}>
          <a href="/sportbetrieb" className="btn btn-ghost" style={{ padding: "12px 22px", fontSize: 12 }}>
            {t("club.toSportsbetrieb")} <ArrowOut size={11} />
          </a>
        </div>
      </div>
    </section>
  );
};

export const Experience = () => {
  const { t } = useTranslation();
  return (
  <section className="section experience" id="experience">
    <div className="container">
      <div className="section-head reveal">
        <div>
          <div className="section-eyebrow-row">
            <span className="section-num">04</span>
            <span className="section-divider" />
            <span className="eyebrow">{t("experience.whyJoin")}</span>
          </div>
          <h2 className="section-title" style={{ marginTop: 24 }} dangerouslySetInnerHTML={{ __html: t("experience.moreThan") }} />
        </div>
        <p className="section-lede">
          {t("experience.workingClubhouse")}
        </p>
      </div>

      <div className="experience-grid reveal">
        <div className="exp-card exp-card-tables" style={{ padding: 0, overflow: "hidden" }}>
          <img
            src="/images/floor-plan.jpg"
            alt="Club floor plan with 10 match-grade tables"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              display: "block",
            }}
          />
        </div>

        <div className="exp-card exp-card-cloth">
          <svg className="exp-card-icon" viewBox="0 0 24 24" fill="none">
            <rect x="2.5" y="5.5" width="19" height="13" rx="2" stroke="currentColor" strokeWidth="1.5" />
            <rect x="5" y="8" width="14" height="8" rx="1" stroke="currentColor" strokeWidth="1" opacity="0.5" />
            <circle cx="3.8" cy="6.8" r="0.9" fill="currentColor" /><circle cx="20.2" cy="6.8" r="0.9" fill="currentColor" />
            <circle cx="3.8" cy="17.2" r="0.9" fill="currentColor" /><circle cx="20.2" cy="17.2" r="0.9" fill="currentColor" />
          </svg>
          <div className="eyebrow exp-card-eyebrow">{t("experience.cloth.eyebrow")}</div>
          <h3 dangerouslySetInnerHTML={{ __html: t("experience.cloth.title") }} />
          <p>{t("experience.cloth.short")}</p>
        </div>

        <div className="exp-card exp-card-clubhouse">
          <svg className="exp-card-icon" viewBox="0 0 24 24" fill="none">
            <path d="M3 18h18M5 18V8a2 2 0 012-2h10a2 2 0 012 2v10M9 18v-6h6v6" stroke="currentColor" strokeWidth="1.5" />
          </svg>
          <div className="eyebrow exp-card-eyebrow">{t("experience.clubhouse.eyebrow")}</div>
          <h3 dangerouslySetInnerHTML={{ __html: t("experience.clubhouse.title") }} />
          <p>{t("experience.clubhouse.desc")}</p>
        </div>

        <div className="exp-card exp-card-training">
          <svg className="exp-card-icon" viewBox="0 0 24 24" fill="none">
            <path d="M12 2l2.4 4.9 5.4.8-3.9 3.8.9 5.4L12 14.3 7.2 16.7l.9-5.4L4.2 7.7l5.4-.8z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          </svg>
          <div className="eyebrow exp-card-eyebrow">{t("experience.training.eyebrow")}</div>
          <h3>{t("experience.training.title")}</h3>
          <p style={{ color: "var(--bone-200)" }} dangerouslySetInnerHTML={{ __html: t("experience.training.desc") }} />
        </div>

        <div className="exp-card exp-card-league">
          <svg className="exp-card-icon" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="15" r="5" stroke="currentColor" strokeWidth="1.5" />
            <path d="M8.6 11.4 6 3h4l2 5 2-5h4l-2.6 8.4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <div className="eyebrow exp-card-eyebrow">{t("experience.league.eyebrow")}</div>
          <h3>{t("experience.league.title")}</h3>
          <p>{t("experience.league.desc")}</p>
        </div>
      </div>
    </div>
  </section>
);
};

const getPlans = (t) => [
  {
    tag: t("membership.regular.tag"),
    name: t("membership.regular.name"),
    price: "40",
    period: t("membership.period"),
    kaution: t("membership.regular.kaution"),
    tagline: t("membership.regular.tagline"),
    features: [
      t("membership.regular.feat1"),
      t("membership.regular.feat2"),
      t("membership.regular.feat3"),
      t("membership.regular.feat4"),
      t("membership.regular.feat5"),
    ],
    cta: t("membership.regular.cta"),
    subject: "Mitgliedschaft%20Einzel%20Anfrage%20%7C%20BC%20Frankfurt%201912%20e.V.",
    featured: true,
  },
  {
    tag: t("membership.student.tag"),
    name: t("membership.student.name"),
    price: "20",
    period: t("membership.period"),
    kaution: t("membership.student.kaution"),
    tagline: t("membership.student.tagline"),
    features: [
      t("membership.student.feat1"),
      t("membership.student.feat2"),
      t("membership.student.feat3"),
      t("membership.student.feat4"),
      t("membership.student.feat5"),
    ],
    cta: t("membership.student.cta"),
    subject: "Mitgliedschaft%20Student%20Anfrage%20%7C%20BC%20Frankfurt%201912%20e.V.",
    featured: false,
  },
  {
    tag: t("membership.junior.tag"),
    name: t("membership.junior.name"),
    price: "10",
    period: t("membership.period"),
    kaution: t("membership.junior.kaution"),
    tagline: t("membership.junior.tagline"),
    features: [
      t("membership.junior.feat1"),
      t("membership.junior.feat2"),
      t("membership.junior.feat3"),
      t("membership.junior.feat4"),
      t("membership.junior.feat5"),
    ],
    cta: t("membership.junior.cta"),
    subject: "Mitgliedschaft%20Sch%C3%BCler%20Anfrage%20%7C%20BC%20Frankfurt%201912%20e.V.",
    featured: false,
  },
];

export const Membership = () => {
  const { t } = useTranslation();
  const PLANS = getPlans(t);
  const [swiped, setSwiped] = React.useState(false);
  return (
  <section className="section membership" id="membership">
    <div className="container">
      <div className="section-head reveal">
        <div>
          <h2 className="section-title" dangerouslySetInnerHTML={{ __html: t("membership.threeWays") }} />
        </div>
        <p className="section-lede">
          {t("membership.flatFair")}
        </p>
      </div>

      <div className={`member-carousel ${swiped ? "" : "hinting"}`}>
      <div className="member-grid reveal" onScroll={e => { if (!swiped && e.currentTarget.scrollLeft > 10) setSwiped(true); }}>
        {PLANS.map(p => (
          <div key={p.name} className={`member-card ${p.featured ? "featured" : ""}`}>
            <div className="member-tag">{p.tag}</div>
            <div className="member-name">{p.name}</div>
            <div className="member-price">
              <span className="member-price-cur">€</span>
              <span className="member-price-num">{p.price}</span>
              <span className="member-price-period">{p.period}</span>
            </div>
            <div className="member-kaution">{p.kaution}</div>
            <ul className="member-features">
              {p.features.map(f => <li key={f}>{f}</li>)}
            </ul>
            <a href="#" onClick={e => { e.preventDefault(); openMail(["1vorsitzender", "vize-sport"], p.subject); }} className={`btn ${p.featured ? "btn-brass" : "btn-ghost"} member-cta`}>
              {p.cta} <Arrow />
            </a>
          </div>
        ))}
      </div>
      </div>

    </div>
  </section>
);
};


const Lightbox = ({ items, index, onClose, onNav }) => {
  const touchX = React.useRef(null);
  const savedIndex = React.useRef(index);
  const [closing, setClosing] = React.useState(false);
  const [navDir, setNavDir] = React.useState(0);
  const [imgKey, setImgKey] = React.useState(0);

  if (index != null) savedIndex.current = index;

  const handleClose = React.useCallback(() => setClosing(true), []);

  const handleNav = React.useCallback((d) => {
    setNavDir(d);
    setImgKey(k => k + 1);
    onNav(d);
  }, [onNav]);

  const handleAnimEnd = React.useCallback((e) => {
    if (closing && e.target === e.currentTarget && e.animationName === 'lb-fade-out') {
      setClosing(false);
      onClose();
    }
  }, [closing, onClose]);

  const isOpen = index != null || closing;
  React.useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") handleClose();
      else if (e.key === "ArrowRight") handleNav(1);
      else if (e.key === "ArrowLeft") handleNav(-1);
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, handleClose, handleNav]);

  if (!isOpen) return null;
  const item = items[savedIndex.current];
  if (!item) return null;

  const navClass = navDir > 0 ? 'lb-nav-right' : navDir < 0 ? 'lb-nav-left' : 'lb-nav-none';

  const onTouchStart = (e) => { touchX.current = e.touches[0].clientX; };
  const onTouchEnd = (e) => {
    if (touchX.current == null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    if (Math.abs(dx) > 50) handleNav(dx < 0 ? 1 : -1);
    touchX.current = null;
  };

  return (
    <div className={`lightbox${closing ? ' lightbox-closing' : ''}`}
         role="dialog" aria-modal="true"
         onClick={closing ? undefined : handleClose}
         onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}
         onAnimationEnd={handleAnimEnd}>
      <button className="lightbox-close" aria-label="Close" onClick={closing ? undefined : handleClose}>&times;</button>
      <button className="lightbox-arrow lightbox-prev" aria-label="Previous"
              onClick={(e) => { e.stopPropagation(); if (!closing) handleNav(-1); }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
      </button>
      <figure className="lightbox-figure" onClick={(e) => e.stopPropagation()}>
        <img key={imgKey} className={`lightbox-img ${navClass}`} src={item.img} alt={item.caption} />
      </figure>
      <button className="lightbox-arrow lightbox-next" aria-label="Next"
              onClick={(e) => { e.stopPropagation(); if (!closing) handleNav(1); }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
      </button>
    </div>
  );
};

export const Gallery = ({ images = [] }) => {
  const { t } = useTranslation();
  const [active, setActive] = React.useState(null);

  const items = images.map((row, i) => ({
    cls: `g${(i % 7) + 1}`,
    caption: row.titel ?? '',
    img: row.bild_url,
  }));

  const nav = React.useCallback((dir) => {
    setActive((cur) => (cur == null ? cur : (cur + dir + items.length) % items.length));
  }, [items.length]);

  return (
  <section className="section" id="gallery" style={{ paddingTop: 0, scrollMarginTop: 80 }}>
    <div className="container">
      <div className="reveal" style={{ marginBottom: 48 }}>
        <h2 className="section-title" style={{ fontSize: "clamp(42px, 5vw, 80px)" }} dangerouslySetInnerHTML={{ __html: t("gallery.title") }} />
        <p className="section-lede" style={{ marginTop: 20 }}>
          {t("gallery.letLight")}
        </p>
      </div>

      {items.length > 0 && (
        <div className="gallery-scroll reveal">
          {items.map((g, i) => (
            <div key={i} className="gallery-item" onClick={() => setActive(i)}
                 role="button" tabIndex={0} aria-label={`Open image: ${g.caption}`}
                 onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setActive(i); } }}>
              <img
                src={g.img}
                alt={g.caption}
                loading="lazy"
                style={{
                  position: "absolute", inset: 0,
                  width: "100%", height: "100%",
                  objectFit: "cover",
                  imageOrientation: "from-image",
                  filter: "brightness(0.85) contrast(1.05) saturate(0.9)",
                  transition: "filter 0.5s var(--ease-out), transform 0.6s var(--ease-out)",
                }}
              />
              {g.caption && (
                <div style={{
                  position: "absolute", bottom: 0, left: 0, right: 0,
                  padding: "48px 24px 24px",
                  background: "linear-gradient(transparent, rgba(5,5,6,0.85))",
                  fontFamily: "var(--font-mono)", fontSize: 12,
                  letterSpacing: "0.06em", color: "var(--bone-300)",
                }}>
                  {g.caption}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>

    <Lightbox items={items} index={active} onClose={() => setActive(null)} onNav={nav} />
  </section>
);
};

export const ClubSection = ({ images = [], hideGallery = false }) => {
  const { t, lang } = useTranslation();
  const [active, setActive] = React.useState(null);

  const items = images.map((row) => ({ caption: row.titel ?? '', img: row.bild_url }));
  const nav = React.useCallback((dir) => {
    setActive((cur) => (cur == null ? cur : (cur + dir + items.length) % items.length));
  }, [items.length]);

  const disciplines = [
    { name: "Pool", desc: t("disc.pool.desc"), image: "/images/disciplines/pool.jpg" },
    { name: "Karambol", desc: t("disc.karambol.desc"), image: "/images/disciplines/karambol.jpg" },
    { name: "Snooker", desc: t("disc.snooker.desc"), image: "/images/disciplines/snooker.jpg" },
  ];

  return (
    <section className="section" id="about" style={{ paddingBottom: 0 }}>
      <div className="container">
        <div className="section-head reveal">
          <div>
            <div className="section-eyebrow-row">
              <span className="section-num">03</span>
              <span className="section-divider" />
              <span className="eyebrow">{t("about.eyebrow")}</span>
            </div>
            <h2 className="section-title" style={{ marginTop: 24 }} dangerouslySetInnerHTML={{ __html: t("about.title") }} />
          </div>
          <p className="section-lede">{t("about.p1")}</p>
        </div>
      </div>

      {/* Discipline image strip */}
      <div className="club-disc-strip reveal" style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 2, marginBottom: 2 }}>
        {disciplines.map((d) => (
          <div key={d.name} className="club-disc-card">
            <img src={d.image} alt={d.name} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", filter: "brightness(0.55) contrast(1.05) saturate(0.75)", transition: "transform 0.7s var(--ease-out), filter 0.5s" }} />
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(transparent 35%, rgba(5,5,6,0.92))" }} />
            <div style={{ position: "absolute", bottom: 28, left: 28, right: 28 }}>
              <div style={{ fontFamily: 'var(--loaded-cormorant), "Cormorant Garamond", Georgia, serif', fontStyle: "italic", fontWeight: 300, fontSize: 40, letterSpacing: "-0.02em", color: "var(--bone-100)", lineHeight: 1 }}>{d.name}</div>
              <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--bone-400)", marginTop: 10, letterSpacing: "0.04em", lineHeight: 1.5 }}>{d.desc}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Sportbetrieb CTA */}
      <div style={{ display: "flex", justifyContent: "center", padding: "40px 0 8px" }}>
        <a href="/sportbetrieb" className="btn btn-ghost" style={{ padding: "12px 22px", fontSize: 12 }}>
          {t("club.toSportsbetrieb")} <ArrowOut size={11} />
        </a>
      </div>

      {/* Gallery scroll */}
      {!hideGallery && items.length > 0 && (
        <div className="gallery-scroll" style={{ marginTop: 0 }}>
          {items.map((g, i) => (
            <div key={i} className="gallery-item" onClick={() => setActive(i)}
                 role="button" tabIndex={0} aria-label={`Open image: ${g.caption}`}
                 onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setActive(i); } }}>
              <img src={g.img} alt={g.caption} loading="lazy" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", imageOrientation: "from-image", filter: "brightness(0.85) contrast(1.05) saturate(0.9)", transition: "filter 0.5s var(--ease-out), transform 0.6s var(--ease-out)" }} />
              {g.caption && (
                <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: "48px 24px 24px", background: "linear-gradient(transparent, rgba(5,5,6,0.85))", fontFamily: "var(--font-mono)", fontSize: 12, letterSpacing: "0.06em", color: "var(--bone-300)" }}>
                  {g.caption}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <Lightbox items={items} index={active} onClose={() => setActive(null)} onNav={nav} />
    </section>
  );
};

// ─── Tournaments (CueScore Live-Fetch) ────────────────────────────────────────
// Ausgelagert nach lib/potential-cuescore-tournament-importScript.js — Nice-to-Haves #30

// ─── News illustrations (dummy) ───────────────────────────────────────────────

const NewsIllustrationFeatured = () => (
  <svg viewBox="0 0 200 300" xmlns="http://www.w3.org/2000/svg" style={{ width: "100%", height: "100%", display: "block" }}>
    <rect width="200" height="300" fill="#0d1420"/>
    {/* table */}
    <rect x="15" y="210" width="170" height="58" rx="6" fill="#15432b"/>
    <rect x="15" y="210" width="170" height="58" rx="6" fill="none" stroke="#1e5c38" strokeWidth="1.5"/>
    {/* balls */}
    <circle cx="60" cy="238" r="11" fill="#c9a84c"/>
    <circle cx="88" cy="228" r="11" fill="#e8e4d9"/>
    <circle cx="116" cy="240" r="11" fill="#2b7fff"/>
    <circle cx="144" cy="226" r="11" fill="#f87171"/>
    {/* cue */}
    <line x1="10" y1="280" x2="130" y2="215" stroke="#9a7a4a" strokeWidth="3" strokeLinecap="round"/>
    {/* person */}
    <circle cx="100" cy="88" r="22" fill="#d4a574"/>
    <ellipse cx="100" cy="74" rx="22" ry="12" fill="#3d2b0a"/>
    <circle cx="92" cy="87" r="3" fill="#5a3e20"/>
    <circle cx="108" cy="87" r="3" fill="#5a3e20"/>
    <path d="M90 100 Q100 108 110 100" fill="none" stroke="#5a3e20" strokeWidth="2.5" strokeLinecap="round"/>
    <path d="M78 110 Q100 102 122 110 L126 172 L74 172 Z" fill="#2b5fa5"/>
    {/* arms up */}
    <line x1="78" y1="125" x2="42" y2="82" stroke="#d4a574" strokeWidth="10" strokeLinecap="round"/>
    <line x1="122" y1="125" x2="158" y2="82" stroke="#d4a574" strokeWidth="10" strokeLinecap="round"/>
    {/* trophy */}
    <path d="M148 82 Q148 64 155 61 Q162 64 162 82 Z" fill="#c9a84c"/>
    <path d="M148 72 Q138 72 138 79 Q138 85 148 83" fill="none" stroke="#c9a84c" strokeWidth="2.5"/>
    <path d="M162 72 Q172 72 172 79 Q172 85 162 83" fill="none" stroke="#c9a84c" strokeWidth="2.5"/>
    <rect x="153" y="82" width="4" height="12" fill="#c9a84c"/>
    <rect x="148" y="94" width="14" height="4" rx="2" fill="#c9a84c"/>
    {/* legs */}
    <rect x="82" y="172" width="14" height="28" rx="5" fill="#1a3a6b"/>
    <rect x="104" y="172" width="14" height="28" rx="5" fill="#1a3a6b"/>
    <ellipse cx="89" cy="200" rx="10" ry="5" fill="#111"/>
    <ellipse cx="111" cy="200" rx="10" ry="5" fill="#111"/>
    {/* confetti */}
    <circle cx="28" cy="42" r="4" fill="#c9a84c" opacity="0.8"/>
    <circle cx="172" cy="35" r="5" fill="#c9a84c" opacity="0.6"/>
    <circle cx="22" cy="140" r="3" fill="#2b7fff" opacity="0.6"/>
    <circle cx="178" cy="145" r="3" fill="#f87171" opacity="0.6"/>
    <circle cx="48" cy="52" r="2.5" fill="#4ade80" opacity="0.7"/>
    <circle cx="156" cy="55" r="2.5" fill="#e8e4d9" opacity="0.5"/>
    <rect x="26" y="160" width="8" height="3" rx="1" fill="#c9a84c" opacity="0.4" transform="rotate(-20 26 160)"/>
    <rect x="166" y="170" width="8" height="3" rx="1" fill="#4ade80" opacity="0.4" transform="rotate(15 166 170)"/>
  </svg>
);

const NEWS_ILLUSTRATIONS = [
  // Card 0: Player taking a shot
  <svg viewBox="0 0 300 140" xmlns="http://www.w3.org/2000/svg" style={{ width: "100%", height: "100%", display: "block" }}>
    <rect width="300" height="140" fill="#0d1420"/>
    <rect x="0" y="75" width="300" height="65" rx="0" fill="#15432b" opacity="0.7"/>
    <rect x="0" y="75" width="300" height="2" fill="#1e5c38"/>
    {/* balls */}
    <circle cx="180" cy="100" r="13" fill="#e8e4d9"/>
    <circle cx="215" cy="96" r="13" fill="#c9a84c"/>
    <circle cx="240" cy="105" r="13" fill="#2b7fff"/>
    {/* cue */}
    <line x1="20" y1="118" x2="166" y2="96" stroke="#9a7a4a" strokeWidth="4" strokeLinecap="round"/>
    {/* person leaning */}
    <ellipse cx="55" cy="72" rx="18" ry="18" fill="#d4a574"/>
    <ellipse cx="55" cy="59" rx="18" ry="10" fill="#3d2b0a"/>
    <circle cx="47" cy="71" r="2.5" fill="#5a3e20"/>
    <circle cx="63" cy="71" r="2.5" fill="#5a3e20"/>
    <path d="M47 82 Q55 88 63 82" fill="none" stroke="#5a3e20" strokeWidth="2" strokeLinecap="round"/>
    {/* body leaning forward */}
    <path d="M37 90 L73 90 L85 118 L25 118 Z" fill="#2b5fa5"/>
    {/* arm extended holding cue */}
    <line x1="73" y1="95" x2="120" y2="105" stroke="#d4a574" strokeWidth="9" strokeLinecap="round"/>
    {/* motion lines */}
    <line x1="155" y1="88" x2="168" y2="88" stroke="#c9a84c" strokeWidth="1.5" opacity="0.5"/>
    <line x1="152" y1="93" x2="167" y2="93" stroke="#c9a84c" strokeWidth="1.5" opacity="0.3"/>
    <line x1="155" y1="98" x2="168" y2="98" stroke="#c9a84c" strokeWidth="1.5" opacity="0.5"/>
  </svg>,
  // Card 1: Two people celebrating
  <svg viewBox="0 0 300 140" xmlns="http://www.w3.org/2000/svg" style={{ width: "100%", height: "100%", display: "block" }}>
    <rect width="300" height="140" fill="#0d1420"/>
    {/* person 1 */}
    <circle cx="100" cy="45" r="20" fill="#d4a574"/>
    <ellipse cx="100" cy="32" rx="20" ry="10" fill="#3d2b0a"/>
    <circle cx="92" cy="44" r="2.5" fill="#5a3e20"/>
    <circle cx="108" cy="44" r="2.5" fill="#5a3e20"/>
    <path d="M90 56 Q100 64 110 56" fill="none" stroke="#5a3e20" strokeWidth="2.5" strokeLinecap="round"/>
    <path d="M80 65 Q100 58 120 65 L122 120 L78 120 Z" fill="#c9a84c" opacity="0.9"/>
    <line x1="80" y1="78" x2="45" y2="40" stroke="#d4a574" strokeWidth="9" strokeLinecap="round"/>
    <line x1="120" y1="78" x2="148" y2="48" stroke="#d4a574" strokeWidth="9" strokeLinecap="round"/>
    {/* person 2 */}
    <circle cx="210" cy="48" r="20" fill="#c9a58a"/>
    <ellipse cx="210" cy="35" rx="20" ry="10" fill="#5a3e20"/>
    <circle cx="202" cy="47" r="2.5" fill="#3d2b0a"/>
    <circle cx="218" cy="47" r="2.5" fill="#3d2b0a"/>
    <path d="M200 59 Q210 67 220 59" fill="none" stroke="#3d2b0a" strokeWidth="2.5" strokeLinecap="round"/>
    <path d="M190 68 Q210 61 230 68 L232 120 L188 120 Z" fill="#2b5fa5"/>
    <line x1="190" y1="80" x2="152" y2="48" stroke="#c9a58a" strokeWidth="9" strokeLinecap="round"/>
    <line x1="230" y1="80" x2="262" y2="42" stroke="#c9a58a" strokeWidth="9" strokeLinecap="round"/>
    {/* high five hands meeting */}
    <circle cx="150" cy="48" r="10" fill="#d4a574" opacity="0.9"/>
    <circle cx="150" cy="48" r="10" fill="#c9a58a" opacity="0.5"/>
    {/* confetti */}
    <circle cx="30" cy="20" r="4" fill="#c9a84c" opacity="0.7"/>
    <circle cx="270" cy="18" r="4" fill="#4ade80" opacity="0.7"/>
    <circle cx="150" cy="15" r="5" fill="#f87171" opacity="0.6"/>
    <circle cx="60" cy="110" r="3" fill="#2b7fff" opacity="0.5"/>
    <circle cx="240" cy="108" r="3" fill="#c9a84c" opacity="0.5"/>
    <rect x="28" y="70" width="9" height="3" rx="1" fill="#c9a84c" opacity="0.5" transform="rotate(-30 28 70)"/>
    <rect x="262" y="72" width="9" height="3" rx="1" fill="#4ade80" opacity="0.5" transform="rotate(25 262 72)"/>
    <rect x="148" y="125" width="9" height="3" rx="1" fill="#f87171" opacity="0.4" transform="rotate(10 148 125)"/>
  </svg>,
  // Card 2: Trophy with energy rays
  <svg viewBox="0 0 300 140" xmlns="http://www.w3.org/2000/svg" style={{ width: "100%", height: "100%", display: "block" }}>
    <rect width="300" height="140" fill="#0d1420"/>
    {/* rays */}
    {[0,30,60,90,120,150,180,210,240,270,300,330].map((angle, i) => (
      <line key={i}
        x1="150" y1="70"
        x2={150 + Math.cos(angle * Math.PI/180) * 90}
        y2={70 + Math.sin(angle * Math.PI/180) * 90}
        stroke="#c9a84c" strokeWidth="1.5" opacity="0.12"
      />
    ))}
    {/* glow */}
    <circle cx="150" cy="70" r="40" fill="#c9a84c" opacity="0.06"/>
    <circle cx="150" cy="70" r="25" fill="#c9a84c" opacity="0.08"/>
    {/* trophy */}
    <path d="M125 90 Q125 48 150 44 Q175 48 175 90 Z" fill="#c9a84c"/>
    <path d="M125 66 Q108 66 108 76 Q108 86 125 82" fill="none" stroke="#c9a84c" strokeWidth="4"/>
    <path d="M175 66 Q192 66 192 76 Q192 86 175 82" fill="none" stroke="#c9a84c" strokeWidth="4"/>
    <rect x="144" y="90" width="12" height="20" fill="#c9a84c"/>
    <rect x="130" y="110" width="40" height="8" rx="4" fill="#c9a84c"/>
    {/* star on trophy */}
    <polygon points="150,55 153,63 162,63 155,68 158,77 150,72 142,77 145,68 138,63 147,63" fill="#fff" opacity="0.9"/>
    {/* billiard balls bottom */}
    <circle cx="55" cy="118" r="14" fill="#e8e4d9" opacity="0.8"/>
    <circle cx="55" cy="118" r="7" fill="none" stroke="#1a1f2e" strokeWidth="1.5"/>
    <text x="55" y="122" textAnchor="middle" fontSize="9" fill="#1a1f2e" fontWeight="bold">8</text>
    <circle cx="240" cy="120" r="12" fill="#2b7fff" opacity="0.8"/>
    <circle cx="265" cy="112" r="10" fill="#f87171" opacity="0.7"/>
    <circle cx="38" cy="108" r="10" fill="#4ade80" opacity="0.6"/>
    {/* sparkles */}
    <circle cx="80" cy="32" r="3.5" fill="#c9a84c" opacity="0.7"/>
    <circle cx="220" cy="28" r="3.5" fill="#c9a84c" opacity="0.7"/>
    <circle cx="50" cy="58" r="2.5" fill="#c9a84c" opacity="0.5"/>
    <circle cx="250" cy="55" r="2.5" fill="#c9a84c" opacity="0.5"/>
  </svg>
];

// ─── News ─────────────────────────────────────────────────────────────────────

const CATEGORY_STYLE = {
  "Turnier":  { color: "#2b7fff", bg: "rgba(43,127,255,0.1)",  border: "rgba(43,127,255,0.25)" },
  "Aufstieg": { color: "#4ade80", bg: "rgba(74,222,128,0.1)",  border: "rgba(74,222,128,0.25)" },
  "Event":    { color: "#fbbf24", bg: "rgba(251,191,36,0.1)",  border: "rgba(251,191,36,0.25)" },
  "News":     { color: "#a5b4c8", bg: "rgba(165,180,200,0.08)", border: "rgba(165,180,200,0.2)" },
};


const CategoryChip = ({ cat }) => {
  const s = CATEGORY_STYLE[cat] ?? CATEGORY_STYLE["News"];
  return (
    <span style={{ display: "inline-block", padding: "3px 10px", borderRadius: 999, fontSize: 10, fontFamily: "var(--font-mono)", letterSpacing: "0.1em", textTransform: "uppercase", color: s.color, background: s.bg, border: `1px solid ${s.border}` }}>
      {cat}
    </span>
  );
};

const formatDate = (dateStr, lang) => {
  const d = new Date(dateStr);
  return d.toLocaleDateString(lang === "DE" ? "de-DE" : "en-GB", { day: "numeric", month: "long", year: "numeric" });
};

const ArticleModal = ({ item, lang, onClose }) => {
  React.useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return ReactDOM.createPortal(
    <div className="article-modal-backdrop" onClick={onClose}>
      <div onClick={e => e.stopPropagation()} className="article-modal-inner">
        {item.bild_url && (
          <div className="article-modal-image">
            <img src={item.bild_url} alt={item.title} />
          </div>
        )}
        <div className="article-modal-content">
          <div className="article-modal-header">
            <span className="article-modal-date">{formatDate(item.date, lang)}</span>
            <button
              onClick={onClose}
              className="article-modal-close"
              onMouseEnter={e => { e.currentTarget.style.opacity = 1; e.currentTarget.querySelector(".back-underline").style.transform = "scaleX(1)"; }}
              onMouseLeave={e => { e.currentTarget.style.opacity = 0.7; e.currentTarget.querySelector(".back-underline").style.transform = "scaleX(0)"; }}
            >
              ✕
              <span className="back-underline" />
            </button>
          </div>
          <h2 className="article-modal-title">{item.title}</h2>
          <p className="article-modal-excerpt">{item.excerpt}</p>
          {item.inhalt && (
            <div
              className="article-body"
              dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(item.inhalt) }}
            />
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};

const NewsCard = ({ item, lang, onClick }) => (
  <div className="news-card" onClick={onClick} style={{ borderRadius: 14, overflow: "hidden", position: "relative", marginBottom: 18, aspectRatio: item.noImage ? undefined : "3/2", cursor: "pointer" }}>
    {item.noImage ? (
      <div style={{ background: "linear-gradient(135deg, var(--ink-200) 0%, var(--ink-100) 100%)", padding: "20px 22px", height: "100%", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "flex-end", gap: 7 }}>
        <span style={{ fontFamily: "var(--font-mono)", fontSize: 13, color: "var(--bone-400)", letterSpacing: "0.06em" }}>{formatDate(item.date, lang)}</span>
        <h4 style={{ fontFamily: "var(--font-display)", fontSize: 17, fontWeight: 400, lineHeight: 1.3, color: "var(--bone-100)", margin: 0, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>{item.title}</h4>
        <p style={{ fontSize: 13, lineHeight: 1.6, color: "rgba(255,255,255,0.55)", margin: 0, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical" }}>{item.excerpt}</p>
      </div>
    ) : (
      <>
        <div style={{ position: "absolute", inset: 0, backgroundImage: `url('${item.bild_url}')`, backgroundSize: "cover", backgroundPosition: "center" }} />
        <div className="news-card-overlay" />
        <div style={{ position: "absolute", inset: 0, padding: "20px 22px", display: "flex", flexDirection: "column", justifyContent: "flex-end", gap: 7 }}>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 13, color: "rgba(255,255,255,0.7)", letterSpacing: "0.06em" }}>{formatDate(item.date, lang)}</span>
          <h4 style={{ fontFamily: "var(--font-display)", fontSize: 17, fontWeight: 400, lineHeight: 1.3, color: "var(--bone-100)", margin: 0, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>{item.title}</h4>
          <p style={{ fontSize: 13, lineHeight: 1.6, color: "rgba(255,255,255,0.55)", margin: 0, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>{item.excerpt}</p>
        </div>
      </>
    )}
  </div>
);

export const News = ({ items = [], turniere = [] }) => {
  const { t, lang } = useTranslation();
  const sorted = [...items].sort((a, b) => new Date(b.date) - new Date(a.date));
  const featured = sorted[0];
  const rest = sorted.slice(1);

  const [openArticle, setOpenArticle] = React.useState(null);
  const [isMobile, setIsMobile] = React.useState(false);
  React.useEffect(() => {
    const check = () => setIsMobile(window.innerWidth <= 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const sidebarRef = React.useRef(null);
  const featuredRef = React.useRef(null);
  const btnRef = React.useRef(null);
  const columnsContainerRef = React.useRef(null);
  const [sidebarHeight, setSidebarHeight] = React.useState(null);
  const [columnsHeight, setColumnsHeight] = React.useState(null);
  const [colWidth, setColWidth] = React.useState(null);

  // Distribute items round-robin across 3 columns (item 0→col0, 1→col1, 2→col2, 3→col0, …)
  const columns3 = React.useMemo(() => {
    const ch = columnsHeight ?? 260;
    const colW = colWidth ?? 300;
    const imageCardH = Math.round(colW * (2 / 3)) + 18;
    const cols = [[], [], []];
    const colHeights = [0, 0, 0];
    for (let i = 0; i < rest.length; i++) {
      const ci = i % 3;
      const h = rest[i].noImage ? 150 : imageCardH;
      if (colHeights[ci] + h > ch) break;
      cols[ci].push(rest[i]);
      colHeights[ci] += h;
    }
    return cols;
  }, [rest, columnsHeight, colWidth]);

  React.useEffect(() => {
    const measure = () => {
      const sidebar = sidebarRef.current;
      const featured = featuredRef.current;
      const btn = btnRef.current;
      const cols = columnsContainerRef.current;
      if (!sidebar) return;
      const sh = sidebar.offsetHeight;
      setSidebarHeight(sh);
      if (cols) {
        const gap = 18;
        setColWidth((cols.offsetWidth - gap * 2) / 3);
      }
      if (featured && btn) {
        setColumnsHeight(Math.max(sh - featured.offsetHeight - btn.offsetHeight - 18 * 2, 100));
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (sidebarRef.current) ro.observe(sidebarRef.current);
    if (featuredRef.current) ro.observe(featuredRef.current);
    if (columnsContainerRef.current) ro.observe(columnsContainerRef.current);
    return () => ro.disconnect();
  }, []);

  return (
  <section className="section" id="news" style={{ background: "var(--ink-050)", position: "relative" }}>
    <div className="container">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 40 }} className="reveal">
        <div>
          <div className="section-eyebrow-row">
            <span className="section-num">{t("news.num")}</span>
            <span className="section-divider" />
            <span className="eyebrow">{t("news.eyebrow")}</span>
          </div>
          <h2 className="section-title" style={{ marginTop: 16 }}>{t("news.headline1")}<em>{t("news.headline2")}</em>.</h2>
        </div>
        <button onClick={() => document.getElementById("kalender")?.scrollIntoView({ behavior: "smooth" })} className="btn btn-ghost news-calendar-btn" style={{ padding: "10px 18px", fontSize: 12, alignItems: "center", gap: 6, flexShrink: 0, cursor: "pointer" }}>
          {t("news.toCalendar")} <ArrowOut size={12} />
        </button>
      </div>

      <div style={{ display: "grid", gap: 16, alignItems: "start" }} className="reveal news-layout">
        <div className="news-cards-main" style={{ display: "flex", flexDirection: "column", gap: 18, height: sidebarHeight ?? undefined }}>
          {/* Featured card */}
          {featured && (
            featured.bild_url ? (
              <div ref={featuredRef} className="news-card" onClick={() => setOpenArticle(featured)} style={{ borderRadius: 16, overflow: "hidden", position: "relative", height: 250, flexShrink: 0, cursor: "pointer" }}>
                <div style={{ position: "absolute", inset: 0, backgroundImage: `url('${featured.bild_url}')`, backgroundSize: "cover", backgroundPosition: "center" }} />
                <div className="news-card-overlay" />
                <div style={{ position: "absolute", inset: 0, padding: "32px 36px", display: "flex", flexDirection: "column", justifyContent: "flex-end", gap: 10 }}>
                  <span className="featured-date" style={{ fontFamily: "var(--font-mono)", fontSize: 15, color: "rgba(255,255,255,0.7)", letterSpacing: "0.06em" }}>{formatDate(featured.date, lang)}</span>
                  <h3 className="featured-title" style={{ fontFamily: "var(--font-display)", fontSize: 28, fontWeight: 400, lineHeight: 1.2, letterSpacing: "-0.02em", color: "var(--bone-100)", margin: 0, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>{featured.title}</h3>
                  <p className="featured-excerpt" style={{ fontSize: 14, lineHeight: 1.65, color: "rgba(255,255,255,0.6)", margin: 0, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>{featured.excerpt}</p>
                </div>
              </div>
            ) : (
              <div ref={featuredRef} className="news-card" onClick={() => setOpenArticle(featured)} style={{ borderRadius: 16, overflow: "hidden", flexShrink: 0, background: "linear-gradient(135deg, var(--ink-200) 0%, var(--ink-100) 100%)", padding: "28px 36px", display: "flex", flexDirection: "column", gap: 10, cursor: "pointer" }}>
                <span className="featured-date" style={{ fontFamily: "var(--font-mono)", fontSize: 15, color: "var(--bone-400)", letterSpacing: "0.06em" }}>{formatDate(featured.date, lang)}</span>
                <h3 className="featured-title" style={{ fontFamily: "var(--font-display)", fontSize: 28, fontWeight: 400, lineHeight: 1.2, letterSpacing: "-0.02em", color: "var(--bone-100)", margin: 0 }}>{featured.title}</h3>
                <p className="featured-excerpt" style={{ fontSize: 14, lineHeight: 1.65, color: "var(--bone-400)", margin: 0 }}>{featured.excerpt}</p>
              </div>
            )
          )}

          {/* Card grid — 3 separate flex columns (fixes Safari compositing bug with CSS columns) */}
          <div>
            {isMobile ? (
              <div style={{ display: "flex", flexDirection: "column" }}>
                {rest.slice(0, 2).map((item, i) => (
                  <NewsCard key={i} item={item} lang={lang} onClick={() => setOpenArticle(item)} />
                ))}
              </div>
            ) : (
              <div ref={columnsContainerRef} style={{ display: "flex", gap: 18, alignItems: "flex-start", height: columnsHeight ?? "auto" }}>
                {columns3.map((colItems, ci) => (
                  <div key={ci} style={{ flex: 1, display: "flex", flexDirection: "column" }}>
                    {colItems.map((item, i) => (
                      <NewsCard key={i} item={item} lang={lang} onClick={() => setOpenArticle(item)} />
                    ))}
                  </div>
                ))}
              </div>
            )}
          </div>

          <a ref={btnRef} href="/vereinshistorie" className="btn btn-ghost news-history-btn" style={{ padding: "12px 22px", fontSize: 12, alignSelf: "flex-start", flexShrink: 0 }}>
            {t("news.toHistory")} <ArrowOut size={11} />
          </a>
        </div>

        {/* Kommende Turniere sidebar */}
        <div ref={sidebarRef} style={{ background: "var(--ink-100)", border: "1px solid var(--ink-300)", borderRadius: 16, padding: "28px 24px", display: "flex", flexDirection: "column" }}>
          <div style={{ fontFamily: "var(--font-display)", fontSize: 24, fontWeight: 400, letterSpacing: "-0.02em", color: "var(--bone-100)", marginBottom: 24, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span><em style={{ fontStyle: "italic", color: "var(--brass-500)", marginRight: "0.2em" }}>{t("tournaments.sidebarItalic")}</em>{" "}{t("tournaments.sidebarTitle")}</span>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" style={{ color: "var(--brass-500)", flexShrink: 0 }}>
              <path d="M7 3h10v7a5 5 0 0 1-10 0V3z"/>
              <path d="M7 7H4a2 2 0 0 0 0 4h3"/>
              <path d="M17 7h3a2 2 0 0 1 0 4h-3"/>
              <line x1="12" y1="15" x2="12" y2="19"/>
              <line x1="8" y1="21" x2="16" y2="21"/>
            </svg>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 0, flex: 1 }}>
            {(() => {
              const now = new Date();
              const upcoming = turniere.filter(tr => new Date(tr.turnierbeginn) >= now);
              const pastList = turniere.filter(tr => new Date(tr.turnierbeginn) < now);
              const hasPast = pastList.length > 0;
              const maxUpcoming = hasPast ? 3 : 4;
              const upcomingSlots = [...upcoming].sort((a, b) => new Date(b.turnierbeginn) - new Date(a.turnierbeginn));
              while (upcomingSlots.length < maxUpcoming) upcomingSlots.unshift(null);
              const slots = hasPast ? [...upcomingSlots, pastList[0]] : upcomingSlots;
              return slots.map((tr, i) => {
                const isLast = i === slots.length - 1;
                if (!tr) return (
                  <div key={`ph-${i}`} style={{ padding: "20px 0", borderBottom: isLast ? "none" : "1px solid var(--ink-300)", opacity: 0.18 }}>
                    <div style={{ fontFamily: "var(--font-mono)", letterSpacing: "0.06em", marginBottom: 8 }}>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                        <div style={{ fontSize: 13, lineHeight: 1, color: "var(--bone-500)" }}>— —</div>
                      </div>
                      <div style={{ fontSize: 12, lineHeight: 1, color: "var(--bone-500)", marginTop: 14 }}>Kein Turnier geplant</div>
                    </div>
                    <div style={{ fontSize: 17, fontWeight: 400, color: "var(--bone-500)", lineHeight: 1.3, marginBottom: 6, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>—</div>
                    <a className="turnier-link" style={{ pointerEvents: "none", color: "var(--bone-500)" }}>— <ArrowOut size={11} /></a>
                  </div>
                );
                const past = new Date(tr.turnierbeginn) < new Date();
                const uhrzeit = tr.turnierbeginn ? new Date(tr.turnierbeginn).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" }) : null;
                return (
                  <div key={tr.id ?? i} style={{ padding: "20px 0", borderBottom: isLast ? "none" : "1px solid var(--ink-300)" }}>
                    <div style={{ fontFamily: "var(--font-mono)", letterSpacing: "0.06em", marginBottom: 8 }}>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                        <div style={{ fontSize: 13, lineHeight: 1, color: past ? "var(--bone-500)" : "var(--brass-500)", opacity: past ? 0.4 : 1, minWidth: 0, overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis" }}>
                          {new Date(tr.turnierbeginn).toLocaleDateString(lang === "DE" ? "de-DE" : "en-GB", { day: "2-digit", month: "short" })}
                          {uhrzeit && <span style={{ color: "var(--bone-500)", marginLeft: 12, fontSize: 12 }}>{uhrzeit}</span>}
                          <span style={{ color: "var(--bone-500)", marginLeft: 8 }}>· {tr.disziplin}</span>
                        </div>
                        {past && <span style={{ fontSize: 11, color: "var(--bone-500)", opacity: 0.5, fontFamily: "var(--font-mono)", letterSpacing: "0.06em", flexShrink: 0, marginLeft: 8 }}>{t("tournaments.vergangen")}</span>}
                      </div>
                      <div style={{ fontSize: 12, lineHeight: 1, color: tr.typ === "intern" ? "rgba(248,113,113,0.5)" : "rgba(134,239,172,0.5)", marginTop: 14, fontFamily: "inherit" }}>{tr.typ === "intern" ? t("tournaments.intern") : t("tournaments.open")}</div>
                    </div>
                    <div style={{ fontSize: 17, fontWeight: 400, color: "var(--bone-100)", lineHeight: 1.3, marginBottom: 6, opacity: past ? 0.4 : 1, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{tr.name}</div>
                    {tr.href
                      ? <a href={tr.href} target="_blank" rel="noopener" className="turnier-link" style={{}}>
                          {past ? t("tournaments.resultsCuescore") : t("tournaments.registerCuescore")} <ArrowOut size={11} />
                        </a>
                      : <span className="turnier-link" style={{ opacity: 0.4, cursor: "default", pointerEvents: "none" }}>
                          {t("tournaments.linkSoon")}
                        </span>
                    }
                  </div>
                );
              });
            })()}
          </div>
          <a href="https://cuescore.com/bcfrankfurt1912/tournaments" target="_blank" rel="noopener" className="btn btn-ghost turnier-all-btn" style={{ marginTop: 20, padding: "9px 14px", fontSize: 11, display: "inline-flex", alignItems: "center", gap: 5, justifyContent: "center", whiteSpace: "nowrap" }}>
            {t("tournaments.allOnCuescore")} <ArrowOut size={11} />
          </a>
        </div>
      </div>

      <button
        onClick={() => document.getElementById("kalender")?.scrollIntoView({ behavior: "smooth" })}
        className="news-to-calendar-cue"
        style={{ position: "absolute", bottom: 64, left: "50%", transform: "translateX(-50%)", background: "none", border: "none", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 12, padding: 0, opacity: 0.7, transition: "opacity 0.2s", zIndex: 10, pointerEvents: "all" }}
        onMouseEnter={e => e.currentTarget.style.opacity = 1}
        onMouseLeave={e => e.currentTarget.style.opacity = 0.7}
      >
        <div style={{ fontFamily: "var(--font-mono)", fontSize: 10, letterSpacing: "0.2em", textTransform: "uppercase", color: "var(--bone-500)" }}>{t("news.toCalendarFull")}</div>
        <div style={{ width: 1, height: 40, background: "linear-gradient(to bottom, var(--brass-500), transparent)", position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 12, background: "var(--brass-500)", animation: "scroll-cue 3.6s ease-in-out infinite" }} />
        </div>
      </button>
    </div>
    {openArticle && <ArticleModal item={openArticle} lang={lang} onClose={() => setOpenArticle(null)} />}
  </section>
);
};

// ─── Calendar ─────────────────────────────────────────────────────────────────

export const KATEGORIE_ICON = {
  "Heimspiel":               <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="3" x2="5" y2="21"/><path d="M5 3 L18 8 L5 13"/></svg>,
  "Auswärtsspiel":           <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="3" x2="5" y2="21"/><path d="M5 3 L18 8 L5 13"/></svg>,
  "Internes Vereinsturnier": <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M7 3h10v7a5 5 0 0 1-10 0V3z"/><path d="M7 7H4a2 2 0 0 0 0 4h3"/><path d="M17 7h3a2 2 0 0 1 0 4h-3"/><line x1="12" y1="15" x2="12" y2="19"/><line x1="8" y1="21" x2="16" y2="21"/></svg>,
  "Öffentliches Hausturnier":<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M7 3h10v7a5 5 0 0 1-10 0V3z"/><path d="M7 7H4a2 2 0 0 0 0 4h3"/><path d="M17 7h3a2 2 0 0 1 0 4h-3"/><line x1="12" y1="15" x2="12" y2="19"/><line x1="8" y1="21" x2="16" y2="21"/></svg>,
  "Mannschaftstraining":     <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/></svg>,
  "Training Anfänger":       <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/></svg>,
  "Training Fortgeschritten":<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/></svg>,
  "Mitgliederversammlung":   <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
  "Sonstiges":               <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>,
};

// Weekdays generated dynamically via locale (see CalendarSection)

/* Farbcodes für die Disziplin-Badges — analog zu /spiele. */
const UPCOMING_DISCIPLINE_COLOR = {
  Pool: "#6fa3e0",
  Snooker: "#6dc98a",
  "Karambol GB": "#e08080",
  "Karambol KB": "#e87a8e",
};

const UPCOMING_STAFFEL_LABEL = { LL: "Landesliga", BL: "Bezirksliga", VL: "Verbandsliga", OL: "Oberliga" };

function upcomingEvents(events, limit = 5) {
  const now = Date.now();
  return events
    .filter(ev => {
      const end = ev.termin_ende ? new Date(ev.termin_ende) : null;
      const start = new Date(ev.termin);
      const ref = end || start;
      return ref.getTime() >= now;
    })
    .sort((a, b) => new Date(a.termin) - new Date(b.termin))
    .slice(0, limit);
}

function UpcomingRow({ ev, t, lang }) {
  const color = UPCOMING_DISCIPLINE_COLOR[ev.spielart] || "var(--bone-300)";
  const staffelLabel = ev.staffel ? UPCOMING_STAFFEL_LABEL[ev.staffel] || ev.staffel : null;
  const kategorieKey = `cal.kategorie.${ev.kategorie}`;
  const kategorieLabel = ev.kategorie ? (t(kategorieKey) !== kategorieKey ? t(kategorieKey) : ev.kategorie) : null;
  const showTeams = ev.heimmannschaft && ev.gastmannschaft && ev.kategorie === "Heimspiel";

  const d = new Date(ev.termin);
  const locale = lang === "EN" ? "en-GB" : "de-DE";
  const dayNum = String(d.getDate()).padStart(2, "0");
  const monthShort = new Intl.DateTimeFormat(locale, { month: "short" }).format(d);
  const weekday = new Intl.DateTimeFormat(locale, { weekday: "long" }).format(d);
  const time = ev.ganztaegig ? t("cal.allDay") : `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;

  return (
    <a
      href={ev.dateKey ? `/spiele?view=calendar&datum=${ev.dateKey}` : "/spiele?view=calendar"}
      className="match-card upcoming-row"
      style={{
        display: "grid",
        gridTemplateColumns: "subgrid",
        gridColumn: "1 / -1",
        alignItems: "center",
        columnGap: 20,
        padding: "16px 22px",
        borderLeft: `3px solid ${color}`,
        textDecoration: "none",
        color: "inherit",
      }}
    >
      <div className="up-date" style={{ display: "flex", flexDirection: "column", alignItems: "center", minWidth: 56 }}>
        <span style={{ display: "inline-flex", alignItems: "baseline", gap: 5, fontFamily: "var(--font-mono)", color: "var(--bone-100)", lineHeight: "22px", whiteSpace: "nowrap" }}>
          <span style={{ fontSize: 18 }}>{dayNum}</span>
          <span style={{ fontSize: 12, letterSpacing: "0.08em", textTransform: "uppercase" }}>{monthShort}</span>
        </span>
        <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--bone-400)", marginTop: 4 }}>
          {weekday}
        </span>
      </div>

      <div className="up-badges" style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <span
          className={KATEGORIE_ICON[ev.kategorie] ? "kat-icon" : undefined}
          data-tip={KATEGORIE_ICON[ev.kategorie] ? kategorieLabel : undefined}
          aria-label={KATEGORIE_ICON[ev.kategorie] ? kategorieLabel : undefined}
          style={{ width: 16, flexShrink: 0, display: "flex", justifyContent: "center", color }}
        >
          {KATEGORIE_ICON[ev.kategorie] ?? null}
        </span>
        <div className="up-badge-stack" style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
          {ev.spielart && (
            <span
              className="tc-badge"
              style={{
                background: `color-mix(in oklch, ${color} 16%, transparent)`,
                color,
                border: `1px solid color-mix(in oklch, ${color} 40%, transparent)`,
              }}
            >
              {ev.spielart}
            </span>
          )}
          {staffelLabel && (
            <span
              className="tc-badge"
              style={{ background: "var(--ink-100)", color: "var(--bone-400)", border: "1px solid var(--ink-300)" }}
            >
              {ev.staffel}
            </span>
          )}
        </div>
      </div>

      <div className="up-main" style={{ minWidth: 0 }}>
        {showTeams ? (
          <div className="match-teams" style={{ margin: 0, gap: 4 }}>
            <div className="match-team"><span className="team-name" style={{ fontWeight: 500 }}>{ev.heimmannschaft}</span></div>
            <div className="match-team"><span className="team-name" style={{ color: "var(--bone-300)" }}>{ev.gastmannschaft}</span></div>
          </div>
        ) : (
          <div style={{ fontFamily: "var(--font-display)", fontSize: 16, color: "var(--bone-100)", lineHeight: 1.3 }}>
            {ev.titel || kategorieLabel}
          </div>
        )}
      </div>

      <span className="tc-date up-time" style={{ fontSize: 15, color: "var(--bone-100)", textAlign: "right" }}>{time}</span>
    </a>
  );
}

export const UpcomingEventsSection = ({ veranstaltungen = [] }) => {
  const { t, lang } = useTranslation();
  const items = React.useMemo(() => upcomingEvents(veranstaltungen, 5), [veranstaltungen]);

  return (
    <section className="section" id="kalender" style={{ background: "linear-gradient(to bottom, var(--ink-050) 0%, transparent 120px), radial-gradient(ellipse at 15% -10%, color-mix(in srgb, var(--felt-700) 70%, transparent) 0%, var(--ink-050) 55%, var(--ink-000) 100%)" }}>
      <div className="container">
        <div style={{ marginBottom: 32 }}>
          <div className="section-eyebrow-row">
            <span className="section-num">02</span>
            <span className="section-divider" />
            <span className="eyebrow">{t("nav.games")}</span>
          </div>
          <h2 className="section-title" style={{ marginTop: 16 }}>{t("cal.headline1")} <em>{t("cal.headline2")}</em></h2>
          <p style={{ marginTop: 12, fontSize: 15, color: "var(--bone-400)", fontFamily: "var(--font-display)", maxWidth: 640 }}>{t("cal.upcomingLede")}</p>
        </div>

        {items.length === 0 ? (
          <div style={{ padding: "60px 0", textAlign: "center", color: "var(--bone-400)", fontFamily: "var(--font-display)", fontSize: 15 }}>
            {t("spiele.empty")}
          </div>
        ) : (
          <div className="upcoming-list" style={{ display: "grid", gridTemplateColumns: "auto 150px 1fr auto", columnGap: 20, rowGap: 10, marginBottom: 32 }}>
            {items.map(ev => (
              <UpcomingRow key={ev.id} ev={ev} t={t} lang={lang} />
            ))}
          </div>
        )}

        <div style={{ display: "flex", justifyContent: "center" }}>
          <a href="/spiele?view=calendar&tische=1" className="btn btn-brass" style={{ padding: "12px 28px", fontSize: 13, display: "inline-flex", alignItems: "center", gap: 10 }}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: 0 }}>
              <rect x="3" y="4" width="18" height="18" rx="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
            {t("cal.allMatches")} →
          </a>
        </div>
      </div>
    </section>
  );
};

function buildCalendarDays(year, month) {
  const first = new Date(year, month, 1);
  const last = new Date(year, month + 1, 0);
  const offset = (first.getDay() + 6) % 7;
  const days = Array(offset).fill(null);
  for (let d = 1; d <= last.getDate(); d++) days.push(new Date(year, month, d));
  return days;
}

// Alte Kalender Dummy Daten
// const CALENDAR_EVENTS = [
//   { dateKey: "2026-09-16", titel: "Pool Heimspiel Landesliga Hessen | 3. Spieltag: BC Frankfurt 1912 e.V. 1 vs. Billardclub Rüsselsheim am Rhein e.V.", kategorie: "Heimspiel", spielart: "Pool", termin: "2026-09-16T10:00", termin_ende: "2026-09-16T12:00", ganztaegig: false },
//   { dateKey: "2026-09-16", titel: "Internes Vereinsturnier 9-Ball", kategorie: "Internes Vereinsturnier", spielart: "Pool", termin: "2026-09-16T14:00", termin_ende: "2026-09-16T18:00", ganztaegig: false },
//   { dateKey: "2026-09-16", titel: "Training Fortgeschrittene", kategorie: "Training Fortgeschritten", spielart: "Snooker", termin: "2026-09-16T19:00", termin_ende: "2026-09-16T21:00", ganztaegig: false },
//   { dateKey: "2026-09-16", titel: "Karambol Vereinsturnier — Cadre 47/2", kategorie: "Internes Vereinsturnier", spielart: "Karambol", termin: "2026-09-16T15:00", termin_ende: "2026-09-16T19:00", ganztaegig: false },
//   { dateKey: "2026-09-16", titel: "Training Anfänger Pool", kategorie: "Training Anfänger", spielart: "Pool", termin: "2026-09-16T17:00", termin_ende: "2026-09-16T19:00", ganztaegig: false },
//   { dateKey: "2026-09-16", titel: "Snooker Externe Liga | 2. Spieltag: BCF vs. SC Offenbach", kategorie: "Öffentliches Hausturnier", spielart: "Snooker", termin: "2026-09-16T13:00", termin_ende: "2026-09-16T16:00", ganztaegig: false },
//   { dateKey: "2026-09-16", titel: "Mannschaftstraining Karambol", kategorie: "Mannschaftstraining", spielart: "Karambol", termin: "2026-09-16T20:00", termin_ende: "2026-09-16T22:00", ganztaegig: false },
//   { dateKey: "2026-09-16", titel: "Vereinsabend & Sonstiges", kategorie: "Sonstiges", spielart: null, termin: null, termin_ende: null, ganztaegig: true },
//   { dateKey: "2026-09-22", titel: "Mitgliederversammlung Herbst 2026", kategorie: "Mitgliederversammlung", spielart: null, termin: "2026-09-22T19:00", termin_ende: "2026-09-22T21:00", ganztaegig: false },
// ];

/* Competitive event categories that reserve tables (league + tournaments). */
const COMP_KATEGORIE = new Set([
  "Heimspiel", "Auswärtsspiel", "Internes Vereinsturnier", "Öffentliches Hausturnier",
]);

/* Category-specific reservations that target exact tables (no discipline coupling, no buffer).
   Keyed by `${spielart}|${kategorie}` → list of table ids turned red during the event band. */
const CATEGORY_TABLE_RULES = {
  "Pool|Mannschaftstraining": ["p3", "p4"],
  "Pool|Training Anfänger": ["p1", "p2", "p3", "p4"],
};

/* Floor-plan tables mapped to disciplines; grid placement mirrors the club layout.
   orient: "h" wide table, "v" tall table. kind: "table" playable, "lounge" greyed non-playable.
   group: coupled tables share one status (shared space blocks each other). */
const DIAGRAM_TABLES = [
  { id: "bk1", label: "Big Karambol 1", kind: "table", type: "karambol", pockets: false, orient: "h", col: "1 / 3", row: "1 / 2" },
  { id: "p1",  label: "Pool 1",         kind: "table", type: "pool",     pockets: true,  orient: "v", col: "3 / 4", row: "1 / 2" },
  { id: "p2",  label: "Pool 2",         kind: "table", type: "pool",     pockets: true,  orient: "v", col: "4 / 5", row: "1 / 2" },
  { id: "bk2", label: "Big Karambol 2", kind: "table", type: "karambol", pockets: false, orient: "h", col: "1 / 3", row: "2 / 3" },
  { id: "sn1", label: "Snooker 1",      kind: "table", type: "snooker",  pockets: true,  orient: "h", col: "3 / 5", row: "2 / 3" },
  { id: "sk1", label: "Small Karambol 1", kind: "table", type: "karambol", pockets: false, orient: "v", col: "1 / 2", row: "3 / 4" },
  { id: "sk2", label: "Small Karambol 2", kind: "table", type: "karambol", pockets: false, orient: "v", col: "2 / 3", row: "3 / 4" },
  { id: "p3",  label: "Pool 3",         kind: "table", type: "pool",     pockets: true,  orient: "v", col: "3 / 4", row: "3 / 4" },
  { id: "p4",  label: "Pool 4",         kind: "table", type: "pool",     pockets: true,  orient: "v", col: "4 / 5", row: "3 / 4" },
  { id: "sn2", label: "Snooker 2",      kind: "table", type: "snooker",  pockets: true,  orient: "h", col: "1 / 3", row: "4 / 5" },
  { id: "lng", label: "Aufenthaltsraum", kind: "lounge", orient: "h", col: "3 / 5", row: "4 / 5" },
];

/* Disciplines that reserve a table (and coupled tables that share its space), plus
   proximity rules. Each contribution: { src: discipline, cap?: "yellow" }. A table's status
   is the worst of its contributions. cap:"yellow" never exceeds yellow (a soft block)
   unless the table has its own full-strength game pushing it to red. */
const TABLE_RULES = {
  bk1: [{ src: "Karambol GB" }],
  bk2: [{ src: "Karambol GB" }, { src: "Karambol KB" }],
  sk1: [{ src: "Karambol KB" }, { src: "Snooker" }, { src: "Karambol GB" }],
  sk2: [{ src: "Karambol KB" }, { src: "Snooker" }, { src: "Karambol GB" }],
  sn1: [{ src: "Snooker" }, { src: "Pool" }, { src: "Karambol GB", cap: "yellow" }],
  sn2: [{ src: "Snooker" }, { src: "Karambol KB" }],
  p1:  [{ src: "Pool" }, { src: "Snooker" }, { src: "Karambol GB", cap: "yellow" }],
  p2:  [{ src: "Pool" }, { src: "Snooker" }],
  p3:  [{ src: "Pool" }, { src: "Snooker" }, { src: "Karambol KB" }, { src: "Karambol GB", cap: "yellow" }],
  p4:  [{ src: "Pool" }, { src: "Snooker" }],
};

const OPEN_HOUR = 0;
const CLOSE_HOUR = 23.5;

const STATUS_RANK = { green: 0, yellow: 1, red: 2 };
const worseStatus = (a, b) => (STATUS_RANK[a] >= STATUS_RANK[b] ? a : b);
const capStatus = (status, cap) => (cap ? (STATUS_RANK[status] > STATUS_RANK[cap] ? cap : status) : status);

/* Status for a single discipline on the selected day + hour.
   red = during the game band (start to end), yellow = 1h pre-game buffer, green = free. */
const statusForDiscipline = (disc, dayEvents, selectedMs) => {
  let status = "green";
  for (const ev of dayEvents) {
    if (!COMP_KATEGORIE.has(ev.kategorie)) continue;
    if (ev.spielart !== disc) continue;
    if (!ev.termin) continue;
    const start = new Date(ev.termin).getTime();
    const end = ev.termin_ende
      ? new Date(ev.termin_ende).getTime()
      : start + (Number(ev.dauer_stunden) || 2) * 3600e3;
    const bufferFrom = start - 1 * 3600e3;
    if (selectedMs >= start && selectedMs <= end) return "red";
    if (selectedMs >= bufferFrom && selectedMs < start) status = "yellow";
  }
  return status;
};

/* Table ids turned red by category-targeted events (e.g. Pool training) active at the given time.
   These reserve exact tables during the event band only, with no yellow buffer or coupling. */
const categoryReservedTables = (dayEvents, selectedMs) => {
  const reserved = new Set();
  for (const ev of dayEvents) {
    const targets = CATEGORY_TABLE_RULES[`${ev.spielart}|${ev.kategorie}`];
    if (!targets || !ev.termin) continue;
    const start = new Date(ev.termin).getTime();
    const end = ev.termin_ende
      ? new Date(ev.termin_ende).getTime()
      : start + (Number(ev.dauer_stunden) || 2) * 3600e3;
    if (selectedMs >= start && selectedMs <= end) targets.forEach(id => reserved.add(id));
  }
  return reserved;
};

export const TablesDiagram = ({ veranstaltungen = [], selectedDate = null }) => {
  const { lang } = useTranslation();
  const baseDay = React.useMemo(() => {
    const d = selectedDate ? new Date(selectedDate) : new Date();
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  }, [selectedDate]);
  const dayKey = `${baseDay.getFullYear()}-${String(baseDay.getMonth()+1).padStart(2,"0")}-${String(baseDay.getDate()).padStart(2,"0")}`;
  const dayEvents = React.useMemo(
    () => veranstaltungen.filter(e => e.dateKey === dayKey),
    [veranstaltungen, dayKey]
  );

  const [slotMin, setSlotMin] = React.useState(() => {
    const now = new Date();
    let m = now.getHours() * 60 + (now.getMinutes() >= 30 ? 30 : 0);
    m = Math.round(m / 30) * 30;
    return Math.min(Math.max(m, OPEN_HOUR * 60), CLOSE_HOUR * 60);
  });

  const overallAtMs = React.useCallback((ms) => {
    const disc = {};
    for (const d of ["Pool", "Snooker", "Karambol GB", "Karambol KB"]) {
      disc[d] = statusForDiscipline(d, dayEvents, ms);
    }
    const reserved = categoryReservedTables(dayEvents, ms);
    let worst = "green";
    for (const [id, rules] of Object.entries(TABLE_RULES)) {
      let st = rules.reduce((acc, r) => worseStatus(acc, capStatus(disc[r.src], r.cap)), "green");
      if (reserved.has(id)) st = "red";
      worst = worseStatus(worst, st);
    }
    return { disc, reserved, worst };
  }, [dayEvents]);

  const selectedMs = baseDay.getTime() + slotMin * 60e3;
  const tableStatus = React.useMemo(() => {
    const { disc, reserved } = overallAtMs(selectedMs);
    const out = {};
    for (const [id, rules] of Object.entries(TABLE_RULES)) {
      out[id] = rules.reduce((acc, r) => worseStatus(acc, capStatus(disc[r.src], r.cap)), "green");
      if (reserved.has(id)) out[id] = "red";
    }
    return out;
  }, [overallAtMs, selectedMs]);
  const overallStatus = Object.values(tableStatus).reduce((acc, s) => worseStatus(acc, s), "green");
  const dateLabel = baseDay.toLocaleDateString(lang === "DE" ? "de-DE" : "en-GB", { weekday: "short", day: "numeric", month: "short" });
  const slotOptions = Array.from({ length: (CLOSE_HOUR - OPEN_HOUR) * 2 + 1 }, (_, i) => OPEN_HOUR * 60 + i * 30);
  const fmtSlot = (m) => `${String(Math.floor(m / 60) % 24).padStart(2,"0")}:${String(m % 60).padStart(2,"0")}`;
  const STATUS_DOT = { green: "🟢", yellow: "🟡", red: "🔴" };
  const slotLabel = (m) => `${STATUS_DOT[overallAtMs(baseDay.getTime() + m * 60e3).worst]}  ${fmtSlot(m)}`;
  const statusBorder = { green: "#1f7a46", yellow: "#b5922a", red: "#b23b3b" }[overallStatus];

  const [open, setOpen] = React.useState(false);
  /* Beim Anklicken eines Kalendertags automatisch aufklappen. */
  React.useEffect(() => { if (selectedDate) setOpen(true); }, [selectedDate]);
  /* Über den Startseiten-Button (?tische=1) direkt aufgeklappt öffnen. */
  React.useEffect(() => {
    if (new URLSearchParams(window.location.search).get("tische") === "1") setOpen(true);
  }, []);

  const legend = lang === "DE"
    ? [["#1f7a46","Frei"],["#b5922a","Reserviert bald"],["#b23b3b","Ligaspiel"]]
    : [["#1f7a46","Free"],["#b5922a","Reserved soon"],["#b23b3b","League game"]];

  return (
    <div style={{ marginTop: 32, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        aria-expanded={open}
        className="btn btn-ghost"
        style={{ padding: "12px 24px", fontSize: 13, display: "inline-flex", alignItems: "center", gap: 10 }}
      >
        {lang === "DE" ? "Tischbelegung" : "Table availability"}
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
          style={{ transform: open ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.3s ease", flexShrink: 0 }}>
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      <div style={{ width: "100%", display: "grid", gridTemplateRows: open ? "1fr" : "0fr", transition: "grid-template-rows 0.35s ease" }}>
        <div style={{ overflow: "hidden", minHeight: 0 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 20, alignItems: "center", paddingTop: 24 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap", justifyContent: "center" }}>
              <span style={{ fontSize: 14, color: "var(--bone-300)", fontFamily: "var(--font-display)" }}>{dateLabel}</span>
              <select
                value={slotMin}
                onChange={e => setSlotMin(Number(e.target.value))}
                className="tables-hour-select"
                style={{ borderColor: statusBorder, boxShadow: `0 0 0 1px ${statusBorder}` }}
                aria-label={lang === "DE" ? "Uhrzeit wählen" : "Select time"}
              >
                {slotOptions.map(m => (
                  <option key={m} value={m}>{slotLabel(m)}</option>
                ))}
              </select>
            </div>

            <div style={{
              width: "100%",
              maxWidth: 560,
              display: "grid",
              gridTemplateColumns: "repeat(4, 1fr)",
              gridTemplateRows: "repeat(4, 1fr)",
              gap: 26,
              aspectRatio: "4 / 4.6",
              padding: 22,
              background: "linear-gradient(160deg, #2a2320, #18120f)",
              border: "1px solid var(--ink-300)",
              borderRadius: 14,
            }}>
              {DIAGRAM_TABLES.map(tbl => {
                const status = tbl.kind === "lounge" ? "lounge" : (tableStatus[tbl.id] ?? "green");
                return (
                  <div key={tbl.id} style={{ gridColumn: tbl.col, gridRow: tbl.row, minWidth: 0, minHeight: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <TablePlanTable label={tbl.label} status={status} orient={tbl.orient} kind={tbl.kind} type={tbl.type} pockets={tbl.pockets} />
                  </div>
                );
              })}
            </div>

            <div style={{ display: "flex", gap: 20, flexWrap: "wrap", justifyContent: "center" }}>
              {legend.map(([color, label]) => (
                <span key={label} style={{ display: "inline-flex", alignItems: "center", gap: 6, fontFamily: "var(--font-mono)", fontSize: 10, letterSpacing: "0.04em", textTransform: "uppercase", color: "var(--bone-400)" }}>
                  <span style={{ width: 12, height: 12, borderRadius: 3, background: color, flexShrink: 0 }} />
                  {label}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const CalendarSection = ({ veranstaltungen = [], fullWidth = false, onSelect = null, rightPanel = null }) => {
  const { t, lang } = useTranslation();
  const events = veranstaltungen;
  const [current, setCurrent] = React.useState(() => {
    const now = new Date(); return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selected, setSelected] = React.useState(null);
  React.useEffect(() => { if (onSelect) onSelect(selected); }, [selected, onSelect]);
  const today = new Date();
  const year = current.getFullYear();
  const month = current.getMonth();
  const days = buildCalendarDays(year, month);
  const locale = lang === "DE" ? "de-DE" : "en-GB";
  const monthLabel = current.toLocaleDateString(locale, { month: "long", year: "numeric" });
  const weekdaysShort = Array.from({ length: 7 }, (_, i) =>
    new Date(2024, 0, 1 + i).toLocaleDateString(locale, { weekday: "short" })
  );
  const toKey = (d) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
  const selectedKey = selected ? toKey(new Date(selected)) : null;
  const selectedEvents = selectedKey ? events.filter(e => e.dateKey === selectedKey) : [];
  const [displayEvents, setDisplayEvents] = React.useState([]);
  const [displayNoEvents, setDisplayNoEvents] = React.useState(false);
  const [contentVisible, setContentVisible] = React.useState(true);
  const [scrollEdge, setScrollEdge] = React.useState({ top: true, bottom: false });
  const [openShareIdx, setOpenShareIdx] = React.useState(null);
  const [copiedIdx, setCopiedIdx] = React.useState(null);
  const scrollRef = React.useRef(null);
  const [isMobile, setIsMobile] = React.useState(false);
  const [mobileExiting, setMobileExiting] = React.useState(false);
  React.useEffect(() => {
    const check = () => setIsMobile(window.innerWidth <= 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const datum = params.get("datum");
    if (!datum) return;
    const d = new Date(datum + "T00:00:00");
    if (isNaN(d.getTime())) return;
    setCurrent(new Date(d.getFullYear(), d.getMonth(), 1));
    setSelected(d.toDateString());
    setTimeout(() => {
      document.getElementById("kalender")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
  }, []);

  const handleSidebarScroll = (e) => {
    const el = e.currentTarget;
    setScrollEdge({
      top: el.scrollTop <= 0,
      bottom: el.scrollTop >= el.scrollHeight - el.clientHeight - 1,
    });
  };

  React.useEffect(() => {
    if (!selectedKey) {
      const count = displayEvents.length + (displayNoEvents ? 1 : 0);
      if (count > 0) {
        setMobileExiting(true);
        const exitMs = (count - 1) * 20 + 420;
        const t = setTimeout(() => {
          setMobileExiting(false);
          setDisplayEvents([]);
          setDisplayNoEvents(false);
        }, exitMs);
        return () => { clearTimeout(t); setMobileExiting(false); };
      }
      setDisplayEvents([]);
      setDisplayNoEvents(false);
      return;
    }
    setMobileExiting(false);
    setContentVisible(false);
    setOpenShareIdx(null);
    const t = setTimeout(() => {
      if (selectedEvents.length > 0) { setDisplayEvents([...selectedEvents].sort((a, b) => {
  if (b.ganztaegig !== a.ganztaegig) return (b.ganztaegig ? 1 : 0) - (a.ganztaegig ? 1 : 0);
  return new Date(a.termin) - new Date(b.termin);
})); setDisplayNoEvents(false); }
      else { setDisplayEvents([]); setDisplayNoEvents(true); }
      setContentVisible(true);
      if (scrollRef.current) {
        scrollRef.current.scrollTop = 0;
        setScrollEdge({ top: true, bottom: false });
      }
    }, 180);
    return () => clearTimeout(t);
  }, [selectedKey]);

  return (
  <section className="section" id="kalender" style={fullWidth
    ? { paddingTop: 24, paddingBottom: 40, background: "none" }
    : { background: "linear-gradient(to bottom, var(--ink-050) 0%, transparent 120px), radial-gradient(ellipse at 15% -10%, color-mix(in srgb, var(--felt-700) 70%, transparent) 0%, var(--ink-050) 55%, var(--ink-000) 100%)" }}>
    <div className="container">
      <div style={{ marginBottom: 40 }}>
        <div className="section-eyebrow-row">
          <span className="section-num">02</span>
          <span className="section-divider" />
          <span className="eyebrow">{t("nav.games")}</span>
        </div>
        <h2 className="section-title" style={{ marginTop: 16 }}>{t("cal.headline1")} <em>{t("cal.headline2")}</em></h2>
        <p style={{ marginTop: 12, fontSize: 15, color: "var(--bone-400)", fontFamily: "var(--font-display)" }}>{t("cal.lede")}</p>
      </div>

      <div className={rightPanel ? "cal-split" : ""} style={{ display: "flex", justifyContent: "center", alignItems: rightPanel ? "flex-start" : "stretch", gap: rightPanel ? 32 : 0 }}>
      <div className="cal-grid-col" style={rightPanel ? { flex: "1 1 0", minWidth: 0 } : fullWidth ? { flex: "0 1 840px", minWidth: 0, maxWidth: 840 } : { flex: "0 0 840px", maxWidth: 840 }}>
        {/* Month nav */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: isMobile ? 12 : 24, padding: isMobile ? "10px 16px" : "16px 24px", background: "var(--ink-100)", borderRadius: isMobile ? 20 : 12, border: "1px solid var(--ink-300)" }}>
          <button onClick={() => setCurrent(new Date(year, month - 1, 1))}
            style={{ background: "transparent", border: "none", color: "var(--bone-400)", padding: "6px 8px", cursor: "pointer", lineHeight: 1, transition: "color 0.2s", display: "flex", alignItems: "center" }}
            onMouseEnter={e => e.currentTarget.style.color = "var(--brass-500)"}
            onMouseLeave={e => e.currentTarget.style.color = "var(--bone-400)"}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
          </button>
          <span style={{ fontFamily: "var(--font-display)", fontSize: isMobile ? 18 : 24, color: "var(--bone-100)", fontWeight: 400 }}>{monthLabel}</span>
          <button onClick={() => setCurrent(new Date(year, month + 1, 1))}
            style={{ background: "transparent", border: "none", color: "var(--bone-400)", padding: "6px 8px", cursor: "pointer", lineHeight: 1, transition: "color 0.2s", display: "flex", alignItems: "center" }}
            onMouseEnter={e => e.currentTarget.style.color = "var(--brass-500)"}
            onMouseLeave={e => e.currentTarget.style.color = "var(--bone-400)"}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
          </button>
        </div>

        {/* Weekday headers */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: isMobile ? 2 : 8, marginBottom: isMobile ? 0 : 4 }}>
          {weekdaysShort.map(d => (
            <div key={d} style={{ textAlign: "center", fontFamily: "var(--font-mono)", fontSize: 10, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--bone-500)", padding: isMobile ? "4px 0" : 8 }}>{d}</div>
          ))}
        </div>

        {/* Day cells */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: isMobile ? 2 : 8 }}>
          {days.map((date, i) => {
            if (!date) return <div key={`e-${i}`} />;
            const isToday = date.toDateString() === today.toDateString();
            const isPast = date < today && !isToday;
            const key = toKey(date);
            const cellEvents = events.filter(e => e.dateKey === key).sort((a, b) => {
              if (b.ganztaegig !== a.ganztaegig) return (b.ganztaegig ? 1 : 0) - (a.ganztaegig ? 1 : 0);
              return new Date(a.termin) - new Date(b.termin);
            });
            const isSelected = selected === date.toDateString();
            const getDotColor = (ev) => ev.spielart === "Pool" ? "#6fa3e0"
              : ev.spielart === "Snooker" ? "#6dc98a"
              : ev.spielart === "Karambol GB" ? "#e08080"
              : ev.spielart === "Karambol KB" ? "#e87a8e"
              : "var(--bone-300)";
            if (isMobile) return (
              <div key={i} onClick={() => setSelected(s => s === date.toDateString() ? null : date.toDateString())} style={{ aspectRatio: "1", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 3, background: "transparent", border: "none", opacity: isPast && !isSelected ? 0.3 : 1, cursor: "pointer" }}>
                <div style={{ width: 30, height: 30, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "50%", background: isSelected ? "var(--brass-500)" : "transparent", border: isToday && !isSelected ? "1.5px solid var(--bone-400)" : "none", color: isSelected ? "var(--ink-000)" : isToday ? "var(--bone-100)" : "var(--bone-400)", fontFamily: "var(--font-sans)", fontSize: 13, fontWeight: isToday || isSelected ? 700 : 400 }}>
                  {date.getDate()}
                </div>
                {cellEvents.length > 0 && (
                  <div style={{ display: "flex", gap: 2, justifyContent: "center" }}>
                    {cellEvents.slice(0, 3).map((ev, ci) => (
                      <span key={ci} style={{ width: 4, height: 4, borderRadius: "50%", background: getDotColor(ev), display: "inline-block", flexShrink: 0 }} />
                    ))}
                  </div>
                )}
              </div>
            );
            return (
              <div key={i} onClick={() => setSelected(s => s === date.toDateString() ? null : date.toDateString())} style={{ aspectRatio: "1", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-start", gap: 5, padding: "8px 4px 5px", background: "var(--ink-100)", border: isSelected ? "2px solid var(--brass-500)" : isToday ? "2px solid var(--bone-300)" : "1px solid var(--ink-300)", borderRadius: 8, color: isSelected ? "var(--brass-500)" : isToday ? "var(--bone-100)" : "var(--bone-300)", fontFamily: "var(--font-sans)", fontSize: 14, fontWeight: isToday || isSelected ? 700 : 400, opacity: isPast && !isSelected ? 0.25 : 1, cursor: "pointer", overflow: "hidden" }}>
                <span>{date.getDate()}</span>
                {cellEvents.length > 0 && (
                  <div style={{ display: "flex", flexDirection: "column", gap: 2, width: "100%", overflow: "hidden" }}>
                    {cellEvents.slice(0, 3).map((ev, ci) => {
                      const barColor = getDotColor(ev);
                      return (
                        <span key={ci} style={{ display: "flex", alignItems: "center", gap: 3, background: `color-mix(in srgb, ${barColor} 22%, transparent)`, borderRadius: 3, padding: "1px 4px", fontSize: 11, color: barColor, lineHeight: 1.3, flexShrink: 0, overflow: "hidden" }}>
                          {KATEGORIE_ICON[ev.kategorie] && <span style={{ flexShrink: 0, display: "flex" }}>{KATEGORIE_ICON[ev.kategorie]}</span>}
                          <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{ev.titel}</span>
                        </span>
                      );
                    })}
                    {cellEvents.length > 3 && (
                      <span style={{ display: "block", borderRadius: 3, padding: "1px 4px", fontSize: 11, color: "var(--bone-400)", lineHeight: 1.3, flexShrink: 0 }}>
                        +{cellEvents.length - 3} weitere
                      </span>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

      </div>

      {rightPanel && (
        <div className="cal-rightpanel" style={{ flex: "1 1 0", minWidth: 0 }}>
          {rightPanel}
        </div>
      )}

      {/* Events sidebar — desktop only */}
      {!rightPanel && (
      <div className="cal-sidebar-desktop" style={{ flex: "0 0 auto", width: selected ? 372 : 0, overflow: "hidden", opacity: selected ? 1 : 0, position: "relative", transition: "width 0.45s cubic-bezier(0.4,0,0.2,1), opacity 0.3s ease" }}>
      <div ref={scrollRef} onScroll={handleSidebarScroll} className="no-scrollbar" style={{ position: "absolute", top: 0, right: 0, bottom: 0, width: 340, display: "flex", flexDirection: "column", gap: 12, padding: "12px 0", boxSizing: "border-box", opacity: contentVisible ? 1 : 0, transition: "opacity 0.18s ease", overflowY: "auto", overflowX: "hidden", scrollbarWidth: "none", msOverflowStyle: "none", maskImage: `linear-gradient(to bottom, ${scrollEdge.top ? "black 0px" : "transparent 0px, black 20px"}, ${scrollEdge.bottom ? "black 100%" : "black calc(100% - 20px), transparent 100%"})`, WebkitMaskImage: `linear-gradient(to bottom, ${scrollEdge.top ? "black 0px" : "transparent 0px, black 20px"}, ${scrollEdge.bottom ? "black 100%" : "black calc(100% - 20px), transparent 100%"})` }}>
        {displayNoEvents && (
          <div style={{ height: "100%", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--bone-500)", fontFamily: "var(--font-mono)", fontSize: 12, letterSpacing: "0.06em", textAlign: "center", padding: 24, border: "1px solid var(--ink-300)", borderRadius: 10, background: "var(--ink-100)" }}>
            {t("cal.noEvents")}
          </div>
        )}
        {displayEvents.map((ev, i) => {
          const now = new Date();
          const evPast = ev.ganztaegig
            ? new Date((ev.dateKey ?? "") + "T23:59:59") < now
            : ev.termin_ende ? new Date(ev.termin_ende) < now : ev.termin ? new Date(ev.termin) < now : false;
          const timeFrom = ev.termin ? new Date(ev.termin).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" }) : null;
          const timeTo = ev.termin_ende ? new Date(ev.termin_ende).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" }) : null;
          const accentColor = ev.spielart === "Pool" ? "#6fa3e0"
            : ev.spielart === "Snooker" ? "#6dc98a"
            : ev.spielart === "Karambol GB" ? "#e08080"
            : ev.spielart === "Karambol KB" ? "#e87a8e"
            : "var(--bone-300)";

          const toIcal = (isoStr) => {
            const d = new Date(isoStr);
            return d.getFullYear() + String(d.getMonth()+1).padStart(2,"0") + String(d.getDate()).padStart(2,"0") + "T" + String(d.getHours()).padStart(2,"0") + String(d.getMinutes()).padStart(2,"0") + "00";
          };
          const googleUrl = (() => {
            if (!ev.termin) return null;
            const start = ev.ganztaegig ? (ev.dateKey ?? "").replace(/-/g,"") : toIcal(ev.termin);
            const end = ev.ganztaegig
              ? (() => { const d = new Date((ev.dateKey ?? "") + "T00:00:00"); d.setDate(d.getDate()+1); return d.getFullYear() + String(d.getMonth()+1).padStart(2,"0") + String(d.getDate()).padStart(2,"0"); })()
              : ev.termin_ende ? toIcal(ev.termin_ende) : toIcal(ev.termin);
            return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(ev.titel ?? "")}&dates=${start}/${end}`;
          })();
          const downloadIcs = () => {
            const start = ev.ganztaegig ? (ev.dateKey ?? "").replace(/-/g,"") : toIcal(ev.termin);
            const end = ev.ganztaegig
              ? (() => { const d = new Date((ev.dateKey ?? "") + "T00:00:00"); d.setDate(d.getDate()+1); return d.getFullYear() + String(d.getMonth()+1).padStart(2,"0") + String(d.getDate()).padStart(2,"0"); })()
              : ev.termin_ende ? toIcal(ev.termin_ende) : toIcal(ev.termin);
            const dtProp = ev.ganztaegig ? "DATE" : "DATE-TIME";
            const ics = `BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//BCF1912//DE\r\nBEGIN:VEVENT\r\nDTSTART;VALUE=${dtProp}:${start}\r\nDTEND;VALUE=${dtProp}:${end}\r\nSUMMARY:${(ev.titel ?? "").replace(/\n/g,"\\n")}\r\nEND:VEVENT\r\nEND:VCALENDAR`;
            const blob = new Blob([ics], { type: "text/calendar" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a"); a.href = url; a.download = "termin.ics"; a.click();
            URL.revokeObjectURL(url);
          };
          const shareLink = () => {
            const url = `${window.location.origin}${window.location.pathname}?datum=${ev.dateKey ?? ""}`;
            const datumLang = (() => {
              if (!ev.dateKey) return "";
              const d = new Date(ev.dateKey + "T00:00:00");
              const monate = ["Januar","Februar","März","April","Mai","Juni","Juli","August","September","Oktober","November","Dezember"];
              return `${d.getDate()} ${monate[d.getMonth()]} ${d.getFullYear()}`;
            })();
            const zeitStr = ev.ganztaegig ? t("cal.allDay") : timeFrom ? `${timeFrom}${timeTo ? ` – ${timeTo}` : ""}${lang === "DE" ? " Uhr" : ""}` : "";
            const spielartZeile = ev.spielart ? `${ev.spielart} · ${ev.kategorie ?? ""}` : (ev.kategorie ?? "");
            const text = [`BC Frankfurt 1912 — Termin:`, spielartZeile, ev.titel ?? "", `${datumLang}${zeitStr ? `, ${zeitStr}` : ""}`, "", url].join("\n");
            navigator.clipboard.writeText(text).then(() => {
              setCopiedIdx(i);
              setTimeout(() => setCopiedIdx(c => c === i ? null : c), 2000);
            });
          };

          return (
          <div key={i} style={{ background: "var(--ink-100)", border: "1px solid var(--ink-300)", ...(ev.ganztaegig ? { borderTop: `3px solid ${accentColor}` } : { borderLeft: `3px solid ${accentColor}` }), borderRadius: 10, padding: "16px 18px", display: "flex", flexDirection: "column", gap: 10, opacity: evPast ? 0.4 : 1 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 5, background: "var(--ink-200)", border: "1px solid var(--ink-300)", borderRadius: 20, padding: "3px 10px", fontFamily: "var(--font-mono)", fontSize: 10, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--bone-400)" }}>
                {KATEGORIE_ICON[ev.kategorie] ?? null}
                {t(`cal.kategorie.${ev.kategorie}`) || ev.kategorie}
              </span>
              {ev.spielart && (
                <span style={{ display: "inline-flex", alignItems: "center", gap: 5, background: `color-mix(in srgb, ${accentColor} 12%, transparent)`, border: `1px solid color-mix(in srgb, ${accentColor} 30%, transparent)`, borderRadius: 20, padding: "3px 10px", fontFamily: "var(--font-mono)", fontSize: 10, letterSpacing: "0.08em", textTransform: "uppercase", color: accentColor }}>
                  <span style={{ width: 5, height: 5, borderRadius: "50%", background: accentColor, display: "inline-block", flexShrink: 0 }} />
                  {ev.spielart}
                </span>
              )}
            </div>
            <div style={{ fontFamily: "var(--font-display)", fontSize: 17, fontWeight: 600, color: "var(--bone-100)", lineHeight: 1.35 }}>{ev.titel}</div>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 13, color: "var(--bone-400)", display: "flex", alignItems: "center", gap: 6 }}>
              {ev.ganztaegig ? (
                <span>Ganztägig <span style={{ fontFamily: "var(--font-mono)", fontWeight: 700, fontSize: 12 }}>24h</span></span>
              ) : (
                <span>{timeFrom}{timeTo ? ` – ${timeTo}` : ""}{lang === "DE" ? " Uhr" : ""}</span>
              )}
            </div>
            {/* Share row */}
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <button
                onClick={() => setOpenShareIdx(s => s === i ? null : i)}
                style={{ background: "none", border: "none", cursor: "pointer", color: openShareIdx === i ? "var(--bone-300)" : "var(--bone-500)", padding: "2px 0", display: "flex", alignItems: "center", gap: 5, fontFamily: "var(--font-mono)", fontSize: 10, letterSpacing: "0.06em" }}
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/>
                  <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
                </svg>
                {t("cal.share")}
              </button>
            </div>
            <div style={{ maxHeight: openShareIdx === i ? 160 : 0, overflow: "hidden", opacity: openShareIdx === i ? 1 : 0, transition: "max-height 0.35s ease, opacity 0.2s ease" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 2, borderTop: "1px solid var(--ink-300)", paddingTop: 10 }}>
                <button onClick={shareLink} style={{ background: "none", border: "none", cursor: "pointer", color: copiedIdx === i ? "var(--brass-500)" : "var(--bone-300)", fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.06em", padding: "6px 8px", borderRadius: 6, textAlign: "left", display: "flex", alignItems: "center", gap: 8, transition: "background 0.15s" }}
                  onMouseEnter={e => e.currentTarget.style.background = "var(--ink-200)"}
                  onMouseLeave={e => e.currentTarget.style.background = "none"}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
                  {copiedIdx === i ? t("cal.linkCopied") : t("cal.copyLink")}
                </button>
                {googleUrl && (
                  <a href={googleUrl} target="_blank" rel="noopener" style={{ color: "var(--bone-300)", fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.06em", padding: "6px 8px", borderRadius: 6, display: "flex", alignItems: "center", gap: 8, textDecoration: "none", transition: "background 0.15s" }}
                    onMouseEnter={e => e.currentTarget.style.background = "var(--ink-200)"}
                    onMouseLeave={e => e.currentTarget.style.background = "none"}>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                    Google Calendar
                  </a>
                )}
                <button onClick={downloadIcs} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--bone-300)", fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.06em", padding: "6px 8px", borderRadius: 6, textAlign: "left", display: "flex", alignItems: "center", gap: 8, transition: "background 0.15s" }}
                  onMouseEnter={e => e.currentTarget.style.background = "var(--ink-200)"}
                  onMouseLeave={e => e.currentTarget.style.background = "none"}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                  Apple / Outlook (.ics)
                </button>
              </div>
            </div>
          </div>
          );
        })}
      </div>
      </div>
      )}

      </div>

      {/* Mobile event list — shown below grid on small screens */}
      {isMobile && (
        <div style={{ marginTop: 24, opacity: mobileExiting ? 1 : contentVisible ? 1 : 0, transition: (!mobileExiting && !contentVisible) ? "opacity 0.18s ease" : "none" }}>
          {selected && displayNoEvents && (
            <div style={{ textAlign: "center", color: "var(--bone-500)", fontFamily: "var(--font-mono)", fontSize: 12, letterSpacing: "0.06em", padding: "32px 24px", border: "1px solid var(--ink-300)", borderRadius: 10, background: "var(--ink-100)", animation: mobileExiting ? "cal-stagger-out 0.3s ease-out both" : "cal-stagger-in 0.38s cubic-bezier(0.16,1,0.3,1) both" }}>
              {t("cal.noEvents")}
            </div>
          )}
          {!selected && displayEvents.length === 0 && (
            <div style={{ textAlign: "center", color: "var(--bone-500)", fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.08em", padding: "28px 0", animation: "cal-stagger-in 0.3s ease-out both" }}>
              {lang === "DE" ? "Tag auswählen" : "Select a day"}
            </div>
          )}
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {displayEvents.map((ev, i) => {
              const now = new Date();
              const evPast = ev.ganztaegig
                ? new Date((ev.dateKey ?? "") + "T23:59:59") < now
                : ev.termin_ende ? new Date(ev.termin_ende) < now : ev.termin ? new Date(ev.termin) < now : false;
              const timeFrom = ev.termin ? new Date(ev.termin).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" }) : null;
              const timeTo = ev.termin_ende ? new Date(ev.termin_ende).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" }) : null;
              const accentColor = ev.spielart === "Pool" ? "#6fa3e0"
                : ev.spielart === "Snooker" ? "#6dc98a"
                : ev.spielart === "Karambol GB" ? "#e08080"
                : ev.spielart === "Karambol KB" ? "#e87a8e"
                : "var(--bone-300)";
              const toIcal = (isoStr) => {
                const d = new Date(isoStr);
                return d.getFullYear() + String(d.getMonth()+1).padStart(2,"0") + String(d.getDate()).padStart(2,"0") + "T" + String(d.getHours()).padStart(2,"0") + String(d.getMinutes()).padStart(2,"0") + "00";
              };
              const googleUrl = (() => {
                if (!ev.termin) return null;
                const start = ev.ganztaegig ? (ev.dateKey ?? "").replace(/-/g,"") : toIcal(ev.termin);
                const end = ev.ganztaegig
                  ? (() => { const d = new Date((ev.dateKey ?? "") + "T00:00:00"); d.setDate(d.getDate()+1); return d.getFullYear() + String(d.getMonth()+1).padStart(2,"0") + String(d.getDate()).padStart(2,"0"); })()
                  : ev.termin_ende ? toIcal(ev.termin_ende) : toIcal(ev.termin);
                return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(ev.titel ?? "")}&dates=${start}/${end}`;
              })();
              const downloadIcs = () => {
                const start = ev.ganztaegig ? (ev.dateKey ?? "").replace(/-/g,"") : toIcal(ev.termin);
                const end = ev.ganztaegig
                  ? (() => { const d = new Date((ev.dateKey ?? "") + "T00:00:00"); d.setDate(d.getDate()+1); return d.getFullYear() + String(d.getMonth()+1).padStart(2,"0") + String(d.getDate()).padStart(2,"0"); })()
                  : ev.termin_ende ? toIcal(ev.termin_ende) : toIcal(ev.termin);
                const dtProp = ev.ganztaegig ? "DATE" : "DATE-TIME";
                const ics = `BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//BCF1912//DE\r\nBEGIN:VEVENT\r\nDTSTART;VALUE=${dtProp}:${start}\r\nDTEND;VALUE=${dtProp}:${end}\r\nSUMMARY:${(ev.titel ?? "").replace(/\n/g,"\\n")}\r\nEND:VEVENT\r\nEND:VCALENDAR`;
                const blob = new Blob([ics], { type: "text/calendar" });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a"); a.href = url; a.download = "termin.ics"; a.click();
                URL.revokeObjectURL(url);
              };
              const shareLink = () => {
                const url = `${window.location.origin}${window.location.pathname}?datum=${ev.dateKey ?? ""}`;
                const datumLang = (() => {
                  if (!ev.dateKey) return "";
                  const d = new Date(ev.dateKey + "T00:00:00");
                  const monate = ["Januar","Februar","März","April","Mai","Juni","Juli","August","September","Oktober","November","Dezember"];
                  return `${d.getDate()} ${monate[d.getMonth()]} ${d.getFullYear()}`;
                })();
                const zeitStr = ev.ganztaegig ? t("cal.allDay") : timeFrom ? `${timeFrom}${timeTo ? ` – ${timeTo}` : ""}${lang === "DE" ? " Uhr" : ""}` : "";
                const spielartZeile = ev.spielart ? `${ev.spielart} · ${ev.kategorie ?? ""}` : (ev.kategorie ?? "");
                const text = [`BC Frankfurt 1912 — Termin:`, spielartZeile, ev.titel ?? "", `${datumLang}${zeitStr ? `, ${zeitStr}` : ""}`, "", url].join("\n");
                navigator.clipboard.writeText(text).then(() => {
                  setCopiedIdx(i);
                  setTimeout(() => setCopiedIdx(c => c === i ? null : c), 2000);
                });
              };
              return (
                <div key={i} style={{ animation: mobileExiting ? `cal-stagger-out 0.28s cubic-bezier(0.4,0,1,1) ${(displayEvents.length - 1 - i) * 20 + 100}ms both` : `cal-stagger-in 0.38s cubic-bezier(0.16,1,0.3,1) ${i * 70}ms both` }}>
                <div style={{ background: "var(--ink-100)", border: "1px solid var(--ink-300)", ...(ev.ganztaegig ? { borderTop: `3px solid ${accentColor}` } : { borderLeft: `3px solid ${accentColor}` }), borderRadius: 10, padding: "10px 14px", display: "flex", flexDirection: "column", gap: 6, opacity: evPast ? 0.4 : 1 }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 4, background: "var(--ink-200)", border: "1px solid var(--ink-300)", borderRadius: 20, padding: "2px 8px", fontFamily: "var(--font-mono)", fontSize: 9, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--bone-400)" }}>
                      {KATEGORIE_ICON[ev.kategorie] ?? null}
                      {t(`cal.kategorie.${ev.kategorie}`) || ev.kategorie}
                    </span>
                    {ev.spielart && (
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 4, background: `color-mix(in srgb, ${accentColor} 12%, transparent)`, border: `1px solid color-mix(in srgb, ${accentColor} 30%, transparent)`, borderRadius: 20, padding: "2px 8px", fontFamily: "var(--font-mono)", fontSize: 9, letterSpacing: "0.08em", textTransform: "uppercase", color: accentColor }}>
                        <span style={{ width: 4, height: 4, borderRadius: "50%", background: accentColor, display: "inline-block", flexShrink: 0 }} />
                        {ev.spielart}
                      </span>
                    )}
                  </div>
                  <div style={{ fontFamily: "var(--font-display)", fontSize: 14, fontWeight: 600, color: "var(--bone-100)", lineHeight: 1.3 }}>{ev.titel}</div>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
                    <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--bone-400)" }}>
                      {ev.ganztaegig ? <span>Ganztägig</span> : <span>{timeFrom}{timeTo ? ` – ${timeTo}` : ""}{lang === "DE" ? " Uhr" : ""}</span>}
                    </div>
                    <button
                      onClick={() => setOpenShareIdx(s => s === i ? null : i)}
                      style={{ flexShrink: 0, background: "none", border: "none", cursor: "pointer", color: openShareIdx === i ? "var(--bone-300)" : "var(--bone-500)", padding: "2px 0", display: "flex", alignItems: "center", gap: 5, fontFamily: "var(--font-mono)", fontSize: 10, letterSpacing: "0.06em" }}
                    >
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/>
                        <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
                      </svg>
                      {t("cal.share")}
                    </button>
                  </div>
                  <div style={{ maxHeight: openShareIdx === i ? 160 : 0, overflow: "hidden", opacity: openShareIdx === i ? 1 : 0, transition: "max-height 0.35s ease, opacity 0.2s ease" }}>
                    <div style={{ display: "flex", flexDirection: "column", gap: 2, borderTop: "1px solid var(--ink-300)", paddingTop: 10 }}>
                      <button onClick={shareLink} style={{ background: "none", border: "none", cursor: "pointer", color: copiedIdx === i ? "var(--brass-500)" : "var(--bone-300)", fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.06em", padding: "6px 8px", borderRadius: 6, textAlign: "left", display: "flex", alignItems: "center", gap: 8, transition: "background 0.15s" }}>
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
                        {copiedIdx === i ? t("cal.linkCopied") : t("cal.copyLink")}
                      </button>
                      {googleUrl && (
                        <a href={googleUrl} target="_blank" rel="noopener" style={{ color: "var(--bone-300)", fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.06em", padding: "6px 8px", borderRadius: 6, display: "flex", alignItems: "center", gap: 8, textDecoration: "none", transition: "background 0.15s" }}>
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                          Google Calendar
                        </a>
                      )}
                      <button onClick={downloadIcs} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--bone-300)", fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.06em", padding: "6px 8px", borderRadius: 6, textAlign: "left", display: "flex", alignItems: "center", gap: 8, transition: "background 0.15s" }}>
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                        Apple / Outlook (.ics)
                      </button>
                    </div>
                  </div>
                </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

    </div>
  </section>
  );
};

export const Contact = () => {
  const { t } = useTranslation();
  return (
  <section className="section contact" id="contact">
    <div className="container">
      <div className="section-head reveal">
        <div>
          <div className="section-eyebrow-row">
            <span className="section-num">{t("contact.num")}</span>
            <span className="section-divider" />
            <span className="eyebrow">{t("contact.visitContact")}</span>
          </div>
          <h2 className="section-title" style={{ marginTop: 24 }} dangerouslySetInnerHTML={{ __html: t("contact.title") }} />
        </div>
      </div>

      <div className="contact-grid reveal">
        <div>
          {/* Static map image instead of a Google embed: no data goes to Google
              until the visitor clicks the image or one of the buttons below */}
          <a href="https://www.google.com/maps/place/Borsigallee+45+Frankfurt" target="_blank" rel="noopener" className="map-card" style={{ padding: 0, overflow: "hidden", display: "block", position: "relative" }}>
            <img src="/images/location-map.png" alt="Karte: Borsigallee 45, Frankfurt am Main" loading="lazy" className="location-map-img" />
            <span className="footer-map-credit">Kartendaten ©2026 GeoBasis-DE/BKG (©2009), Google</span>
          </a>

          <div className="contact-map-btns" style={{ display: "flex", gap: 12, marginBottom: 32 }}>
            <a href="https://www.google.com/maps/dir/?api=1&destination=Borsigallee+45+Frankfurt" target="_blank" rel="noopener" className="btn btn-brass" style={{ padding: "12px 20px", fontSize: 12 }}>
              {t("contact.getDirections")} <ArrowOut />
            </a>
            <a href="https://www.google.com/maps/place/Borsigallee+45+Frankfurt" target="_blank" rel="noopener" className="btn btn-ghost" style={{ padding: "12px 20px", fontSize: 12 }}>
              {t("contact.openInMaps")} <ArrowOut />
            </a>
          </div>

          <div className="contact-info-block">
            <h4>{t("contact.address.title")}</h4>
            <p>Borsigallee 45<br />60388 Frankfurt am Main</p>
            <div className="contact-transit-list" style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 16 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, color: "var(--bone-300)", fontSize: 15 }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, color: "var(--brass-500)" }}><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M9 17V8h4a3 3 0 0 1 0 6H9"/></svg>
                <span>{t("contact.parking")}</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, color: "var(--bone-300)", fontSize: 15 }}>
                <svg width="18" height="18" viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
                  <rect x="1" y="1" width="22" height="22" rx="4" fill="#1a3a6b"/>
                  <text x="12" y="18.5" textAnchor="middle" fontSize="15" fontWeight="800" fontFamily="Arial, system-ui, sans-serif" fill="white">U</text>
                </svg>
                <span>{t("contact.transit")}</span>
              </div>
            </div>
          </div>

          <div className="contact-info-block">
            <h4>{t("contact.contact.title")}</h4>
            <p style={{ marginBottom: 8 }}>
              <ProtectedEmail user="1vorsitzender" style={{ color: "var(--brass-500)", textDecoration: "none" }} />
            </p>
          </div>
        </div>

        <div className="contact-form" style={{
          background: "var(--ink-100)",
          border: "1px solid var(--ink-300)",
          borderRadius: "16px",
          padding: "48px",
          alignSelf: "flex-start",
        }}>
          <div className="eyebrow" style={{ marginBottom: 24, color: "var(--brass-500)" }}>{t("contact.membersOnly")}</div>
          <h3 style={{ fontFamily: "var(--font-display)", fontSize: 36, fontWeight: 400, marginBottom: 16, lineHeight: 1.2, letterSpacing: "-0.02em" }} dangerouslySetInnerHTML={{ __html: t("contact.privateClub") }} />
          <p style={{ color: "var(--bone-300)", fontSize: 15, marginBottom: 24, lineHeight: 1.6 }}>
            {t("contact.privateClubDesc1")}
          </p>
          <p style={{ color: "var(--bone-300)", fontSize: 15, marginBottom: 32, lineHeight: 1.6 }}>
            {t("contact.privateClubDesc2")}
          </p>

          <div style={{
            background: "var(--ink-050)",
            border: "1px solid var(--ink-300)",
            borderRadius: "12px",
            padding: "24px",
            marginTop: "auto",
          }}>
            <h5 style={{
              fontFamily: "var(--font-mono)",
              fontSize: "10px",
              letterSpacing: "0.16em",
              textTransform: "uppercase",
              color: "var(--bone-500)",
              marginBottom: 16,
            }}>{t("contact.membershipInquiries")}</h5>
            <p style={{ marginBottom: 12 }}>
              <ProtectedEmail user="1vorsitzender" style={{ color: "var(--brass-500)", textDecoration: "none", fontFamily: "var(--font-mono)", fontSize: "13px", display: "block" }} />
            </p>
          </div>
          <a href="/mitgliedschaft" className="btn btn-ghost" style={{ marginTop: 40, padding: "10px 18px", fontSize: 12, display: "inline-flex", alignItems: "center", gap: 6, alignSelf: "flex-start" }}>
            {t("contact.membershipBtn")} <Arrow size={12} />
          </a>
        </div>
      </div>
    </div>
  </section>
);
};

const InstagramIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="1.6" />
    <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.6" />
    <circle cx="17.5" cy="6.5" r="1.1" fill="currentColor" />
  </svg>
);

const FacebookIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M14 8.5V6.9c0-.7.2-1.1 1.2-1.1H16.5V3.1C16.1 3 15.2 3 14.3 3c-2 0-3.4 1.2-3.4 3.5v2H8.5V11h2.4v9h2.9v-9h2.2l.4-2.5H14z" />
  </svg>
);

const CueScoreIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6" />
    <text x="12" y="16" textAnchor="middle" fontSize="11" fontWeight="700"
      fontFamily="var(--font-mono), monospace" fill="currentColor">C</text>
  </svg>
);

const YouTubeIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="2.5" y="6" width="19" height="12" rx="3.5" stroke="currentColor" strokeWidth="1.6" />
    <path d="M10.5 9.2v5.6l4.8-2.8-4.8-2.8z" fill="currentColor" />
  </svg>
);

export const Footer = () => {
  const { t } = useTranslation();
  const [onHome, setOnHome] = React.useState(false);
  React.useEffect(() => {
    setOnHome(window.location.pathname === "/");
  }, []);
  const socialLinks = [
    { label: "Instagram", href: "#", icon: <InstagramIcon /> },
    { label: "Facebook", href: "#", icon: <FacebookIcon /> },
    { label: "YouTube", href: "#", icon: <YouTubeIcon /> },
    { label: "CueScore", href: "https://cuescore.com/bcfrankfurt1912", icon: <CueScoreIcon /> },
  ];
  return (
  <footer className="footer">
    <div className="container">
      <div className="footer-grid">
        <div className="footer-brand">
          <h3>Billard Club<br /><em>Frankfurt</em> 1912 e.V.</h3>
          <p>{t("footer.about.line1")}</p>
          {/* Social icons — ausgeblendet bis URLs feststehen
          <div style={{ display: "flex", justifyContent: "center", gap: 12, marginTop: 32 }}>
            {socialLinks.map(({ label, href, icon }) => (
              <a key={label} href={href} aria-label={label}
                {...(href !== "#" ? { target: "_blank", rel: "noopener" } : {})}
                style={{
                  width: 40, height: 40, border: "1px solid var(--ink-300)", borderRadius: "50%",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  color: "var(--bone-200)", textDecoration: "none",
                }}>{icon}</a>
            ))}
          </div>
          */}
        </div>
        <div className="footer-col footer-address">
          <h4>{t("footer.address.title")}</h4>
          <a href="https://www.google.com/maps/place/Borsigallee+45,+60388+Frankfurt+am+Main" target="_blank" rel="noopener" className="footer-address-link">
            {/* Static map image instead of a Google embed:
                no data goes to Google until the visitor clicks the link */}
            <span className="footer-map-card">
              <img src="/images/location-map.png" alt="" loading="lazy" className="location-map-img" />
              <span className="footer-map-credit">Kartendaten ©2026 GeoBasis-DE/BKG (©2009), Google</span>
            </span>
            <span>{t("contact.address.line1")}</span>
            <span>{t("contact.address.line2")}</span>
            <span>{t("contact.address.line3")}</span>
          </a>
        </div>

        <div className="footer-col footer-cuescore">
          <h4>{t("footer.follow.title")}</h4>
          <div className="footer-follow-links">
            <a href="https://cuescore.com/bcfrankfurt1912" target="_blank" rel="noopener" aria-label="CueScore" className="footer-cuescore-link">
              <img src="/images/cuescore-logo-white.svg" alt="CueScore" style={{ width: 108, height: "auto", display: "block" }} />
            </a>
            <a href="https://www.youtube.com/@BCFrankfurt-Masters" target="_blank" rel="noopener" aria-label="YouTube" className="footer-follow-link footer-youtube-link">
              <svg viewBox="0 0 120 22" role="img" aria-hidden="true" style={{ width: 108, height: "auto", display: "block" }}>
                <rect x="0" y="2" width="30" height="20" rx="5" fill="#FF0000" />
                <path d="M12 7.2v9.6l8-4.8-8-4.8z" fill="#fff" />
                <text x="36" y="18" fill="#fff" style={{ fontFamily: "var(--font-sans, sans-serif)", fontSize: 19, fontWeight: 700, letterSpacing: "-0.03em" }}>YouTube</text>
              </svg>
            </a>
          </div>
        </div>

        <div className="footer-col footer-nav">
          <ul>
            {[["#news","News"],["#kalender",t("nav.games")],["#disciplines",t("nav.disciplines")],["#experience",t("nav.experience")],["#contact",t("nav.visit")]].map(([anchor, label]) => {
              return (
                <li key={anchor}>
                  <a href={onHome ? anchor : `/${anchor}`} onClick={onHome ? e => { e.preventDefault(); document.querySelector(anchor)?.scrollIntoView({ behavior: "smooth" }); } : undefined}>
                    {label}
                  </a>
                </li>
              );
            })}
            <li><a href="/impressum">{t("footer.legal.imprint")}</a></li>
            <li><a href="/datenschutz">{t("footer.legal.privacy")}</a></li>
          </ul>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© 1912–{new Date().getFullYear()} · Billard Club Frankfurt e.V.</span>
        <a href="/admin/login" style={{ color: 'var(--bone-500)', fontSize: '0.75rem', opacity: 0.5 }}>{t("footer.boardLogin")}</a>
      </div>
    </div>
  </footer>
);
};
