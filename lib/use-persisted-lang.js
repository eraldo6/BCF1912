"use client";

import React from "react";

/* Sprache seitenübergreifend merken.
   Liest beim Laden "bcf_lang" aus localStorage und speichert jede Änderung
   sofort zurück. Vorher setzten die Unterseiten nur ihren lokalen State,
   dadurch sprang die Sprache beim Seitenwechsel wieder auf Deutsch. */
export function usePersistedLang() {
  const [lang, setLangState] = React.useState("DE");

  React.useEffect(() => {
    try {
      const saved = localStorage.getItem("bcf_lang");
      if (saved) setLangState(saved);
    } catch {}
  }, []);

  const setLang = React.useCallback((next) => {
    setLangState(next);
    try { localStorage.setItem("bcf_lang", next); } catch {}
  }, []);

  return [lang, setLang];
}
