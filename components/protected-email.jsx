'use client'

import React from "react";

/* E-Mail-Schutz gegen Harvester (Address Harvesting / E-Mail-Obfuskation)

   Ziel: Keine vollständige Adresse im server-gerenderten HTML und keine im
   JavaScript-Bundle. Übergeben wird nur der Teil vor dem "@" (z. B. "kasse").
   Das "@" und die Domain werden erst im Browser zur Laufzeit angefügt.

   - HTML vom Server: nur ein unsichtbarer Platzhalter → Stufe 1 + 2 finden nichts
   - Domain als Zeichencodes: der Minifier kann daraus keinen "…@bcfrankfurt.de"-
     String zusammenfalten → auch im JS-Bundle nichts Lesbares
   - Adresse erscheint erst nach dem Laden (useEffect) → Stufe 3 ohne JS findet nichts
   - Gegen Headless-Browser (Stufe 4) hilft nur ein Kontaktformular. */

const DOMAIN = String.fromCharCode(98, 99, 102, 114, 97, 110, 107, 102, 117, 114, 116, 46, 100, 101);
const AT = String.fromCharCode(64);

export function buildEmail(user) {
  return user + AT + DOMAIN;
}

/* Für Buttons: Mail-Programm erst beim Klick öffnen.
   subject wird als fertig URL-kodierter Text übergeben. */
export function openMail(users, subject) {
  const to = users.map(buildEmail).join(",");
  window.location.href = "mailto:" + to + (subject ? "?subject=" + subject : "");
}

export function ProtectedEmail({ user, link = true, style, className }) {
  const [address, setAddress] = React.useState(null);
  React.useEffect(() => { setAddress(buildEmail(user)); }, [user]);

  if (!address) {
    /* Platzhalter in etwa gleicher Länge, damit das Layout nicht springt */
    return (
      <>
        <span className={className} style={{ ...style, visibility: "hidden" }} aria-hidden="true">
          {"x".repeat(user.length + 1 + DOMAIN.length)}
        </span>
        <noscript>
          <span style={style}>E-Mail: bitte JavaScript aktivieren</span>
        </noscript>
      </>
    );
  }

  if (!link) {
    return <span className={className} style={style}>{address}</span>;
  }
  return (
    <a href={"mailto:" + address} className={className} style={style}>
      {address}
    </a>
  );
}
