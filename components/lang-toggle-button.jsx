"use client";

import React from "react";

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

/* Sprach-Button (Flagge + Kürzel). Wird von der Website (LangPicker in
   sections.jsx) und vom Admin-Bereich genutzt — bewusst eigene Datei, damit
   der Admin nicht die ganze Website mitladen muss. */
export const LangToggleButton = ({ lang, setLang }) => {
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
