"use client";

import { Nav, Footer } from "../../components/sections";
import { ProtectedEmail } from "../../components/protected-email";
import { TranslationContext } from "../../components/translation-context";
import { TRANSLATIONS } from "../../lib/translations";
import React from "react";
import { usePersistedLang } from "../../lib/use-persisted-lang";

function Section({ label, children }) {
  return (
    <div style={{ paddingBottom: 28, borderBottom: "1px solid var(--ink-300)", marginBottom: 28 }}>
      <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--bone-500)", marginBottom: 10 }}>
        {label}
      </div>
      <div style={{ fontFamily: "var(--font-sans)", fontSize: 14, color: "var(--bone-200)", lineHeight: 1.7 }}>
        {children}
      </div>
    </div>
  );
}

function P({ children }) {
  return <p style={{ marginBottom: 12 }}>{children}</p>;
}

function A({ href, children }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" style={{ color: "var(--brass-500)", textDecoration: "underline", textUnderlineOffset: 3 }}>
      {children}
    </a>
  );
}

export default function DatenschutzPage() {
  const [lang, setLang] = usePersistedLang();


  const t = (key) => TRANSLATIONS[lang]?.[key] || key;

  return (
    <TranslationContext.Provider value={{ lang, setLang, t }}>
      <Nav />
      <div style={{ minHeight: "100vh", background: "var(--ink-000)", paddingTop: 80 }}>

        {/* Header */}
        <div style={{ borderBottom: "1px solid var(--ink-300)", padding: "48px 0 56px" }}>
          <div className="container">
            <a
              href="/"
              style={{ display: "inline-flex", alignItems: "center", gap: 10, fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.18em", textTransform: "uppercase", textDecoration: "none", opacity: 0.7, transition: "opacity 0.2s", marginBottom: 32 }}
              onMouseEnter={e => { e.currentTarget.style.opacity = 1; e.currentTarget.querySelector(".back-underline").style.transform = "scaleX(1)"; }}
              onMouseLeave={e => { e.currentTarget.style.opacity = 0.7; e.currentTarget.querySelector(".back-underline").style.transform = "scaleX(0)"; }}
            >
              <span style={{ color: "var(--bone-500)", display: "inline-flex", flexDirection: "column", gap: 0 }}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 13 }}>←</span>
                  <span>{t("nav.back")}</span>
                </span>
                <span className="back-underline" style={{ display: "block", height: 1, background: "var(--bone-500)", transformOrigin: "left", transform: "scaleX(0)", transition: "transform 0.25s ease" }} />
              </span>
              <span style={{ color: "var(--bone-700)", fontWeight: 300 }}>/</span>
              <span style={{ color: "var(--brass-500)" }}>{t("nav.datenschutz")}</span>
            </a>
            <h1 style={{ fontFamily: "var(--font-display)", fontSize: "clamp(40px, 7vw, 88px)", fontWeight: 700, color: "var(--bone-100)", lineHeight: 1.05, letterSpacing: "-0.03em", marginBottom: 16 }}>
              Daten&shy;<em style={{ fontStyle: "italic", color: "var(--brass-500)" }}>schutz</em>
            </h1>
            <p style={{ fontFamily: "var(--font-sans)", fontSize: 15, color: "var(--bone-400)", maxWidth: 480, lineHeight: 1.6 }}>
              Informationen zur Verarbeitung personenbezogener Daten gemäß DSGVO.
            </p>
            {lang === "EN" && (
              <p style={{ fontFamily: "var(--font-sans)", fontSize: 14, color: "var(--brass-500)", maxWidth: 480, lineHeight: 1.6, marginTop: 12 }}>
                This page is only available in German.
              </p>
            )}
          </div>
        </div>

        {/* Inhalt */}
        <div style={{ padding: "clamp(36px, 6vw, 72px) 0 100px" }}>
          <div className="container">
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 340px), 1fr))", gap: "0 80px", alignItems: "start" }}>

              {/* Linke Spalte */}
              <div>
                <Section label="1. Verantwortlicher">
                  <P>Billard Club Frankfurt 1912 e.V.<br />
                  Borsigallee 45<br />
                  60388 Frankfurt am Main<br />
                  Deutschland</P>
                  <P>
                    E-Mail: <ProtectedEmail user="info" /><br />
                    Telefon: 06109 / 36780
                  </P>
                  <P>Vertretungsberechtigte Person: Sydney Schindhelm</P>
                  <P>
                    Ein Datenschutzbeauftragter ist nicht benannt, da die gesetzlichen Voraussetzungen dafür (§ 38 BDSG) nicht vorliegen.
                  </P>
                </Section>

                <Section label="2. Hosting">
                  <P>
                    Diese Website wird gehostet bei Vercel Inc., 440 N Barranca Avenue #4133, Covina, CA 91723, USA.
                    Bei jedem Aufruf der Website werden technisch notwendige Verbindungsdaten (IP-Adresse, Zeitstempel, aufgerufene Seite, Browsertyp) in Server-Logfiles gespeichert.
                    Diese Daten werden ausschließlich zur Sicherstellung des Betriebs und zum Schutz vor Angriffen verwendet und gelöscht oder anonymisiert, sobald sie dafür nicht mehr benötigt werden.
                    Rechtsgrundlage: Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse an einem sicheren und stabilen Betrieb der Website).
                  </P>
                  <P>
                    Vercel ist unter dem EU-US Data Privacy Framework (DPF) zertifiziert; die Datenübertragung in die USA erfolgt auf Grundlage dieses Angemessenheitsbeschlusses (Art. 45 DSGVO)
                    sowie ergänzend der EU-Standardvertragsklauseln gemäß Art. 46 Abs. 2 lit. c DSGVO.
                    Weitere Informationen: <A href="https://vercel.com/legal/privacy-notice">vercel.com/legal/privacy-notice</A>
                  </P>
                </Section>

                <Section label="3. Websiteanalyse (Vercel Analytics)">
                  <P>
                    Diese Website nutzt Vercel Analytics zur anonymisierten Auswertung von Seitenaufrufen.
                    Es werden keine Cookies gesetzt, keine IP-Adressen gespeichert und keine personenbezogenen Daten erhoben.
                    Die Auswertung erfolgt ausschließlich auf Basis aggregierter, nicht personenbeziehbarer Daten (Seitenaufrufe, Geräteklasse, Herkunftsland).
                  </P>
                  <P>
                    Rechtsgrundlage: Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse an der Verbesserung der Website).
                    Eine Einwilligung ist nach § 25 Abs. 2 Nr. 2 TDDDG nicht erforderlich, da keine Informationen auf deinem Gerät gespeichert oder ausgelesen werden.
                  </P>
                </Section>

                <Section label="4. Schriften">
                  <P>
                    Diese Website verwendet Schriftarten (Space Grotesk, Cormorant Garamond, JetBrains Mono), die beim Build-Prozess lokal auf dem Server gespeichert werden.
                    Es findet kein Kontakt zu Google-Servern statt. Eine Übermittlung personenbezogener Daten an Dritte erfolgt nicht.
                  </P>
                </Section>

                <Section label="5. Datenbank und Bilder (Supabase)">
                  <P>
                    Inhalte dieser Website (News, Termine, Galerie- und Titelbilder) werden beim Anbieter Supabase Inc. (USA) gespeichert und von dort geladen.
                    Die Server stehen in Frankfurt am Main (EU). Beim Laden der Bilder wird deine IP-Adresse technisch bedingt an Supabase übermittelt.
                    Rechtsgrundlage: Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse am Betrieb der Website).
                  </P>
                  <P>
                    Mit Supabase besteht ein Auftragsverarbeitungsvertrag gemäß Art. 28 DSGVO, der für einen möglichen Zugriff aus den USA die EU-Standardvertragsklauseln einschließt.
                    Weitere Informationen: <A href="https://supabase.com/privacy">supabase.com/privacy</A>
                  </P>
                </Section>

                <Section label="6. Speicherung im Browser">
                  <P>
                    Diese Website speichert im Speicher deines Browsers (Local Storage bzw. Session Storage) ausschließlich technisch notwendige Einstellungen:
                    die gewählte Sprache, dass du den Cookie-Hinweis geschlossen hast, sowie kurzzeitig die Scroll-Position beim Seitenwechsel.
                    Diese Daten verlassen deinen Browser nicht und werden nicht an uns oder Dritte übertragen.
                  </P>
                  <P>
                    Für eingeloggte Vereins-Admins setzt der Login ein technisch notwendiges Cookie.
                    Rechtsgrundlage: § 25 Abs. 2 Nr. 2 TDDDG (unbedingt erforderlich für die Bereitstellung der Website).
                  </P>
                </Section>
              </div>

              {/* Rechte Spalte */}
              <div>
                <Section label="7. Spieldaten (VeVeTo-Import)">
                  <P>
                    Spielpläne und Ergebnisse werden automatisiert von der Plattform VeVeTo (<A href="https://hpbv-veveto.de">hpbv-veveto.de</A>) importiert.
                    Dabei werden ausschließlich öffentlich zugängliche Spieldaten (Mannschaftsnamen, Spieltage, Ergebnisse) abgerufen.
                    Es werden keine personenbezogenen Daten übermittelt oder gespeichert.
                  </P>
                </Section>

                <Section label="8. Externe Links">
                  <P>
                    Diese Website enthält Links zu externen Websites, u.&nbsp;a. zu <A href="https://cuescore.com">CueScore</A>, <A href="https://www.billard-union.de">Deutsche Billard-Union</A>, <A href="https://hpbv-veveto.de">VeVeTo</A>, YouTube, Google Maps und Google Kalender („Termin in Google Kalender eintragen“).
                    Beim Laden unserer Seiten wird keine Verbindung zu diesen Anbietern aufgebaut, erst wenn du einen Link anklickst.
                    Für den Inhalt und die Datenschutzpraktiken dieser externen Seiten sind ausschließlich deren Betreiber verantwortlich.
                    Beim Anklicken eines Links verlässt du unsere Website. Es gilt dann die Datenschutzerklärung des jeweiligen Anbieters.
                  </P>
                  <P>
                    <strong>Karten (Google Maps):</strong> Die Kartenausschnitte auf dieser Website sind Bilder, die von unserem eigenen Server geladen werden.
                    Beim Aufruf der Website werden keine Daten an Google übertragen.
                    Erst wenn du auf eine Karte, „Route planen“ oder „In Maps öffnen“ klickst, wirst du zu Google Maps weitergeleitet (Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Irland).
                    Dort gilt die <A href="https://policies.google.com/privacy">Datenschutzerklärung von Google</A>.
                  </P>
                </Section>

                <Section label="9. Kontakt per E-Mail">
                  <P>
                    Wenn du uns per E-Mail kontaktierst, werden deine Angaben (Name, E-Mail-Adresse, Nachrichteninhalt) zur Bearbeitung deiner Anfrage gespeichert.
                    Eine Weitergabe an Dritte erfolgt nicht. Die Daten werden gelöscht, sobald sie nicht mehr benötigt werden.
                    Rechtsgrundlage: Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse an der Beantwortung von Anfragen).
                  </P>
                  <P>
                    Unsere E-Mail-Postfächer liegen bei der STRATO GmbH, Otto-Ostrowski-Straße 7, 10249 Berlin, auf Servern in Deutschland.
                    STRATO verarbeitet die E-Mails nur in unserem Auftrag; dafür besteht ein Vertrag zur Auftragsverarbeitung (Art. 28 DSGVO).
                    Weitere Informationen: <A href="https://www.strato.de/datenschutz/">strato.de/datenschutz</A>
                  </P>
                </Section>

                <Section label="10. Fotos">
                  <P>
                    Auf dieser Website zeigen wir Fotos aus dem Vereinsleben, z.&nbsp;B. von Turnieren, Spieltagen und Veranstaltungen, auf denen Personen zu erkennen sein können.
                    Rechtsgrundlage ist deine Einwilligung (Art. 6 Abs. 1 lit. a DSGVO) oder unser berechtigtes Interesse an der Darstellung des Vereinslebens (Art. 6 Abs. 1 lit. f DSGVO) in Verbindung mit dem Kunsturhebergesetz (KUG).
                  </P>
                  <P>
                    Wenn du auf einem Foto zu sehen bist und das nicht möchtest, schreib uns an <ProtectedEmail user="info" />. Wir entfernen das Foto dann zeitnah.
                    Eine erteilte Einwilligung kannst du jederzeit mit Wirkung für die Zukunft widerrufen.
                  </P>
                </Section>

                <Section label="11. Speicherdauer">
                  <P>
                    Soweit in dieser Erklärung nicht anders angegeben, löschen wir personenbezogene Daten, sobald sie für ihren Zweck nicht mehr erforderlich sind
                    und keine gesetzlichen Aufbewahrungspflichten (z.&nbsp;B. nach Steuer- oder Handelsrecht) entgegenstehen.
                  </P>
                </Section>

                <Section label="12. Deine Rechte">
                  <P>Du hast gegenüber dem Verantwortlichen folgende Rechte:</P>
                  <ul style={{ paddingLeft: 20, marginBottom: 12 }}>
                    {[
                      "Auskunft über deine gespeicherten Daten (Art. 15 DSGVO)",
                      "Berichtigung unrichtiger Daten (Art. 16 DSGVO)",
                      "Löschung deiner Daten (Art. 17 DSGVO)",
                      "Einschränkung der Verarbeitung (Art. 18 DSGVO)",
                      "Datenübertragbarkeit (Art. 20 DSGVO)",
                      "Widerspruch gegen die Verarbeitung (Art. 21 DSGVO)",
                    ].map(r => (
                      <li key={r} style={{ marginBottom: 6 }}>{r}</li>
                    ))}
                  </ul>
                  <P>
                    Du hast außerdem das Recht, dich bei der zuständigen Aufsichtsbehörde zu beschweren.
                    Für Hessen: <A href="https://www.datenschutz.hessen.de">Hessischer Beauftragter für Datenschutz und Informationsfreiheit</A>.
                  </P>
                </Section>

                <div style={{ paddingTop: 4 }}>
                  <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--bone-500)", marginBottom: 12 }}>
                    Stand
                  </div>
                  <div style={{ fontFamily: "var(--font-sans)", fontSize: 14, color: "var(--bone-400)", lineHeight: 1.8 }}>
                    Dezember 2026. Diese Datenschutzerklärung wird bei Änderungen der Website oder der eingesetzten Dienste aktualisiert.
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>

      </div>
      <Footer />
    </TranslationContext.Provider>
  );
}
