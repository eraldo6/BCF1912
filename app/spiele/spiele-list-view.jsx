"use client";

import React from "react";
import { Segmented } from "./segmented";
import { StandingsPanel } from "./standings-panel";
import { KATEGORIE_ICON } from "../../components/sections";

/* Discipline colors match those used throughout CalendarSection. */
export const DISCIPLINE_COLOR = {
  Pool: "#6fa3e0",
  Snooker: "#6dc98a",
  "Karambol GB": "#e08080",
  "Karambol KB": "#e87a8e",
};

const STAFFEL_LABEL = { LL: "Landesliga", BL: "Bezirksliga", VL: "Verbandsliga", OL: "Oberliga" };

function disciplineColor(spielart) {
  return DISCIPLINE_COLOR[spielart] || "var(--bone-300)";
}

/* True when a team name belongs to BC Frankfurt (home club). */
function isBcf(teamName) {
  return typeof teamName === "string" && /frankfurt\s*1912/i.test(teamName);
}

export function disciplineGroup(spielart) {
  if (!spielart) return null;
  if (spielart.startsWith("Karambol")) return "Karambol";
  return spielart;
}

function weekdayLabel(date, lang) {
  const locale = lang === "EN" ? "en-GB" : "de-DE";
  return new Intl.DateTimeFormat(locale, { weekday: "short" }).format(date);
}

function fullDateLabel(date, lang) {
  const locale = lang === "EN" ? "en-GB" : "de-DE";
  return new Intl.DateTimeFormat(locale, { day: "2-digit", month: "long", year: "numeric" }).format(date);
}

function timeLabel(iso) {
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

function isPast(ev) {
  const end = ev.termin_ende ? new Date(ev.termin_ende) : null;
  const start = new Date(ev.termin);
  const ref = end || start;
  return ref.getTime() < Date.now();
}

/* Group events by their local dateKey and split into upcoming / past. */
function partitionAndGroup(events) {
  const past = [];
  const upcoming = [];
  for (const ev of events) {
    (isPast(ev) ? past : upcoming).push(ev);
  }
  const toGroups = (list) => {
    const map = new Map();
    for (const ev of list) {
      if (!map.has(ev.dateKey)) map.set(ev.dateKey, []);
      map.get(ev.dateKey).push(ev);
    }
    for (const [, arr] of map) {
      arr.sort((a, b) => {
        if (a.ganztaegig && !b.ganztaegig) return -1;
        if (!a.ganztaegig && b.ganztaegig) return 1;
        return new Date(a.termin) - new Date(b.termin);
      });
    }
    return Array.from(map.entries());
  };
  const upcomingGroups = toGroups(upcoming).sort((a, b) => a[0].localeCompare(b[0]));
  const pastGroups = toGroups(past).sort((a, b) => b[0].localeCompare(a[0]));
  return { upcomingGroups, pastGroups };
}

/* One match / event row. */
function Row({ ev, t, lang, past }) {
  const color = disciplineColor(ev.spielart);
  const staffelLabel = ev.staffel ? STAFFEL_LABEL[ev.staffel] || ev.staffel : null;

  const kategorieKey = `cal.kategorie.${ev.kategorie}`;
  const kategorieLabel = ev.kategorie ? (t(kategorieKey) !== kategorieKey ? t(kategorieKey) : ev.kategorie) : null;
  const icon = KATEGORIE_ICON[ev.kategorie] ?? null;

  const showTeams = ev.heimmannschaft && ev.gastmannschaft && ev.kategorie === "Heimspiel";
  const showScore = ev.spieltag != null && ev.kategorie === "Heimspiel";
  const showMatchday = ev.spieltag != null;

  const time = ev.ganztaegig ? t("cal.allDay") : timeLabel(ev.termin);

  return (
    <div
      className="match-card spiele-row"
      style={{
        position: "relative",
        display: "grid",
        gridTemplateColumns: "124px 220px 1fr 100px",
        alignItems: "center",
        gap: 20,
        padding: "18px 22px",
        borderLeft: `3px solid ${color}`,
        opacity: past ? 0.62 : 1,
        filter: past ? "grayscale(0.25)" : "none",
      }}
    >
      {past && (
        <span
          className="spiele-past-tag"
          style={{
            position: "absolute",
            top: 10,
            right: 12,
            padding: "3px 9px",
            borderRadius: 999,
            background: "rgba(245, 241, 232, 0.08)",
            border: "1px solid rgba(245, 241, 232, 0.2)",
            color: "var(--bone-300)",
            fontFamily: "var(--font-mono)",
            fontSize: 9,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
          }}
        >
          {t("spiele.past.tag")}
        </span>
      )}

      {/* Col 1: discipline + staffel badges */}
      <div className="sr-badges" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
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
            style={{
              background: "transparent",
              color: "var(--bone-400)",
              border: "1px solid transparent",
            }}
          >
            {staffelLabel}
          </span>
        )}
      </div>

      {/* Col 2: matchday or kategorie */}
      <div className="tc-discipline sr-kat" style={{ minWidth: 130, color: "var(--bone-300)", fontSize: 12, display: "flex", flexDirection: "column", gap: 6 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {icon && (
            <span
              className="kat-icon"
              data-tip={kategorieLabel}
              aria-label={kategorieLabel}
              style={{ flexShrink: 0, display: "flex", color }}
            >
              {icon}
            </span>
          )}
          <span>{kategorieLabel || ""}</span>
        </div>
        {showMatchday && (
          <span>
            {lang === "EN"
              ? `${t("spiele.matchday")} ${ev.spieltag}`
              : `${ev.spieltag}. ${t("spiele.matchday")}`}
          </span>
        )}
      </div>

      {/* Col 3: teams or titel */}
      <div className="sr-main" style={{ minWidth: 0, display: "flex", justifyContent: "center", textAlign: "center" }}>
        {showTeams ? (
          <div style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr", columnGap: 10, rowGap: 8, alignItems: "center", width: "100%" }}>
            <span
              className="sr-team"
              style={{
                textAlign: "right",
                fontFamily: "var(--font-sans)",
                fontSize: 16,
                fontWeight: isBcf(ev.heimmannschaft) ? 500 : 400,
                color: isBcf(ev.heimmannschaft) ? "var(--brass-500)" : "var(--bone-100)",
              }}
            >
              {ev.heimmannschaft}
            </span>
            <span style={{ textAlign: "center", fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.1em", color: "var(--bone-500)" }}>VS</span>
            <span
              className="sr-team"
              style={{
                textAlign: "left",
                fontFamily: "var(--font-sans)",
                fontSize: 16,
                fontWeight: isBcf(ev.gastmannschaft) ? 500 : 400,
                color: isBcf(ev.gastmannschaft) ? "var(--brass-500)" : "var(--bone-100)",
              }}
            >
              {ev.gastmannschaft}
            </span>
            {showScore && (
              <>
                <span style={{ justifySelf: "end" }} className="score-box">0</span>
                <span style={{ justifySelf: "center", fontSize: 14, color: "var(--bone-500)" }}>:</span>
                <span style={{ justifySelf: "start", display: "inline-flex", alignItems: "center", gap: 10 }}>
                  <span className="score-box">0</span>
                  <span className="sr-score-note" style={{ fontFamily: "var(--font-mono)", fontSize: 10, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--bone-500)", whiteSpace: "nowrap" }}>
                    {t("spiele.scoreNote")}
                  </span>
                </span>
              </>
            )}
          </div>
        ) : (
          <div className="sr-title" style={{ fontFamily: "var(--font-display)", fontSize: 16, color: "var(--bone-100)", lineHeight: 1.3 }}>
            {ev.titel}
          </div>
        )}
      </div>

      {/* Col 4: time */}
      <span className="tc-date sr-time" style={{ fontSize: 15, color: "var(--bone-100)", textAlign: "right" }}>{time}</span>
    </div>
  );
}

/* Relative Angabe (Heute / Morgen) für nahe Termine.
   Wird erst im Browser berechnet, damit Server- und Client-HTML gleich bleiben. */
function useRelativeDayLabel(dateKey, t) {
  const [label, setLabel] = React.useState(null);
  React.useEffect(() => {
    const day = new Date(dateKey + "T00:00:00");
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const diff = Math.round((day - today) / 86400000);
    if (diff === 0) setLabel(t("spiele.rel.today"));
    else if (diff === 1) setLabel(t("spiele.rel.tomorrow"));
    else setLabel(null);
  }, [dateKey, t]);
  return label;
}

function DayHeader({ dateKey, lang, t }) {
  const d = new Date(dateKey + "T00:00:00");
  const rel = useRelativeDayLabel(dateKey, t);
  return (
    <div
      className="reveal spiele-day-header"
      style={{
        display: "flex",
        alignItems: "baseline",
        gap: 14,
        padding: "24px 0 12px",
        borderBottom: "1px solid var(--ink-300)",
        marginBottom: 12,
      }}
    >
      <span className="section-num" style={{ fontSize: 21, textTransform: "uppercase" }}>
        {rel ?? `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}`}
      </span>
      <span className="section-divider" />
      <span className="eyebrow" style={{ fontSize: 12 }}>
        {weekdayLabel(d, lang)} · {fullDateLabel(d, lang)}
      </span>
    </div>
  );
}

function GroupSection({ title, groups, t, lang, empty, standings, defaultOpen = true }) {
  const [open, setOpen] = React.useState(defaultOpen);
  if (groups.length === 0) {
    return (
      <div style={{ padding: "60px 0", textAlign: "center", color: "var(--bone-400)", fontFamily: "var(--font-display)", fontSize: 15 }}>
        {empty}
      </div>
    );
  }
  return (
    <div style={{ marginBottom: 48 }}>
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        aria-expanded={open}
        className="eyebrow"
        style={{
          all: "unset",
          cursor: "pointer",
          display: "inline-flex",
          alignItems: "center",
          gap: 8,
          marginBottom: 8,
          fontFamily: "var(--font-mono)",
          fontSize: 11,
          letterSpacing: "0.18em",
          textTransform: "uppercase",
          color: "var(--brass-500)",
        }}
      >
        {title}
        <span style={{ color: "var(--bone-500)", letterSpacing: "0.06em" }}>({groups.reduce((n, [, rows]) => n + rows.length, 0)})</span>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
          style={{ transform: open ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.3s ease" }}>
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>
      <div style={{ display: "grid", gridTemplateRows: open ? "1fr" : "0fr", transition: "grid-template-rows 0.4s ease" }}>
      <div style={{ overflow: "hidden", minHeight: 0 }}>
      {groups.map(([dateKey, rows]) => {
        /* Panel-Auswahl pro Tag: eindeutige (spielart, staffel_nr) aus den Heimspiel-Zeilen. */
        const keys = new Set();
        for (const ev of rows) {
          if (ev.kategorie === "Heimspiel" && ev.spielart && ev.staffel_nr != null) {
            keys.add(`${ev.spielart}|${ev.staffel_nr}`);
          }
        }
        const panels = [...keys].map(k => standings?.[k]).filter(Boolean);
        return (
          <div key={dateKey} style={{ marginBottom: 24 }}>
            <div
              className="spiele-day-grid"
              style={{
                display: "grid",
                gridTemplateColumns: panels.length ? "minmax(0, 1fr) 320px" : "1fr",
                gap: 24,
                alignItems: "start",
              }}
            >
              <div className="spiele-day-rows">
                <DayHeader dateKey={dateKey} lang={lang} t={t} />
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {rows.map(ev => (
                    <Row key={ev.id} ev={ev} t={t} lang={lang} past={isPast(ev)} />
                  ))}
                </div>
              </div>
              {panels.length > 0 && (
                <aside className="spiele-day-side" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                  {panels.map(p => (
                    <StandingsPanel key={`${p.spielart}|${p.staffel_nr}`} standings={p} t={t} />
                  ))}
                </aside>
              )}
            </div>
          </div>
        );
      })}
      </div>
      </div>
    </div>
  );
}

export function SpieleListView({ veranstaltungen, standings, disciplineFilter, setDisciplineFilter, t, lang }) {
  const filterItems = [
    { value: "all", label: t("spiele.filter.all") },
    { value: "Pool", label: t("spiele.filter.pool"), accentColor: DISCIPLINE_COLOR.Pool },
    { value: "Snooker", label: t("spiele.filter.snooker"), accentColor: DISCIPLINE_COLOR.Snooker },
    { value: "Karambol", label: t("spiele.filter.karambol"), accentColor: DISCIPLINE_COLOR["Karambol GB"] },
  ];

  const filtered = React.useMemo(() => {
    if (disciplineFilter === "all") return veranstaltungen;
    return veranstaltungen.filter(v => disciplineGroup(v.spielart) === disciplineFilter);
  }, [veranstaltungen, disciplineFilter]);

  const { upcomingGroups, pastGroups } = React.useMemo(() => partitionAndGroup(filtered), [filtered]);

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "flex-start", marginBottom: 32 }}>
        <Segmented
          items={filterItems}
          value={disciplineFilter}
          onChange={setDisciplineFilter}
          ariaLabel="Discipline filter"
        />
      </div>

      <GroupSection
        title={t("spiele.upcoming")}
        groups={upcomingGroups}
        t={t}
        lang={lang}
        empty={t("spiele.empty")}
      />

      {pastGroups.length > 0 && (
        <GroupSection
          title={t("spiele.past")}
          defaultOpen={false}
          groups={pastGroups}
          t={t}
          lang={lang}
          empty={t("spiele.empty")}
        />
      )}
    </div>
  );
}
