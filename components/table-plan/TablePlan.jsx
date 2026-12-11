"use client";

import React from "react";

/* Floor-plan layout: grid placement mirrors the club.
   orient "h" = wide (landscape) table, "v" = tall (portrait) table.
   kind "table" = playable billiard table, "lounge" = greyed non-playable panel.
   type "pool" | "snooker" | "karambol" picks the drawing (rails, pockets, markings). */
export const TABLE_PLAN_LAYOUT = [
  { id: "bk1", label: "Big Karambol 1",   kind: "table",  type: "karambol", orient: "h", col: "1 / 3", row: "1 / 2" },
  { id: "p1",  label: "Pool 1",           kind: "table",  type: "pool",     orient: "v", col: "3 / 4", row: "1 / 2" },
  { id: "p2",  label: "Pool 2",           kind: "table",  type: "pool",     orient: "v", col: "4 / 5", row: "1 / 2" },
  { id: "bk2", label: "Big Karambol 2",   kind: "table",  type: "karambol", orient: "h", col: "1 / 3", row: "2 / 3" },
  { id: "sn1", label: "Snooker 1",        kind: "table",  type: "snooker",  orient: "h", col: "3 / 5", row: "2 / 3" },
  { id: "sk1", label: "Small Karambol 1", kind: "table",  type: "karambol", orient: "v", col: "1 / 2", row: "3 / 4" },
  { id: "sk2", label: "Small Karambol 2", kind: "table",  type: "karambol", orient: "v", col: "2 / 3", row: "3 / 4" },
  { id: "p3",  label: "Pool 3",           kind: "table",  type: "pool",     orient: "v", col: "3 / 4", row: "3 / 4" },
  { id: "p4",  label: "Pool 4",           kind: "table",  type: "pool",     orient: "v", col: "4 / 5", row: "3 / 4" },
  { id: "sn2", label: "Snooker 2",        kind: "table",  type: "snooker",  orient: "h", col: "1 / 3", row: "4 / 5" },
  { id: "lng", label: "Aufenthaltsraum",  kind: "lounge",                   orient: "h", col: "3 / 5", row: "4 / 5" },
];

/* Visual styling per status. felt = playing cloth, glow = outer halo. */
export const STATUS_STYLE = {
  green:  { felt: "#1f7a46", glow: "rgba(34,197,94,0.30)" },
  yellow: { felt: "#b5922a", glow: "rgba(234,179,8,0.38)" },
  red:    { felt: "#b23b3b", glow: "rgba(239,68,68,0.40)" },
  lounge: { felt: "#2c2c30", glow: "rgba(0,0,0,0)" },
};

/* Shared walnut rail used by every table. */
const WALNUT = {
  rail: ["#6e4b33", "#3a2617"],
  railEdge: "rgba(255,225,190,0.16)",
  bevel: "#1f140c",
  grain: true,
};

/* Geometry per table type, in SVG units. The cloth is always 200 x 100 (real tables are 2:1);
   R = rail width, C = cushion width, pr / spr = corner / side pocket radius (0 = no pockets). */
const TABLE_SPECS = {
  pool: {
    ...WALNUT,
    W: 200, H: 100, R: 13, C: 4.5, pr: 5.6, spr: 5,
    liner: ["#f1f1f1", "#8c8c90"], sights: "#eadfc6",
  },
  snooker: {
    ...WALNUT,
    W: 200, H: 100, R: 9, C: 3, pr: 3.9, spr: 3.6,
    liner: ["#f4f4f4", "#9a9a9e"], sights: null,
  },
  karambol: {
    ...WALNUT,
    W: 200, H: 100, R: 11, C: 4, pr: 0, spr: 0,
    liner: null, sights: null,
  },
};

const inferType = ({ type, pockets, label = "" }) =>
  type ?? (pockets === false ? "karambol" : /snooker/i.test(label) ? "snooker" : "pool");

/* Builds the six cushion segments of a pocketed table (polygons with angled jaws). */
const pocketCushions = ({ W, H, C, pr, spr }, x0, y0) => {
  const g = pr * 1.2;           // corner mouth, measured along the rail
  const m = spr * 1.05;         // half of the side-pocket mouth
  const sj = C * 0.45;          // side jaw angle offset
  const pts = (arr) => arr.map(([x, y]) => `${x0 + x},${y0 + y}`).join(" ");
  return [
    // top long rail, left & right of the side pocket
    pts([[g, 0], [W / 2 - m, 0], [W / 2 - m - sj, C], [g + C, C]]),
    pts([[W / 2 + m, 0], [W - g, 0], [W - g - C, C], [W / 2 + m + sj, C]]),
    // bottom long rail
    pts([[g, H], [W / 2 - m, H], [W / 2 - m - sj, H - C], [g + C, H - C]]),
    pts([[W / 2 + m, H], [W - g, H], [W - g - C, H - C], [W / 2 + m + sj, H - C]]),
    // short rails
    pts([[0, g], [0, H - g], [C, H - g - C], [C, g + C]]),
    pts([[W, g], [W, H - g], [W - C, H - g - C], [W - C, g + C]]),
  ];
};

/* A single billiard table (or lounge panel), drawn as SVG. Pure presentation. */
export const TablePlanTable = ({ label, status = "green", orient = "h", kind = "table", type, pockets }) => {
  const uid = React.useId().replace(/[^a-zA-Z0-9_-]/g, "");

  if (kind === "lounge") {
    return (
      <div style={{ width: "100%", height: "100%", borderRadius: 8, background: STATUS_STYLE.lounge.felt, border: "1px dashed #55555c", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--bone-500, #8a857c)", fontFamily: "var(--font-mono, monospace)", fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase" }}>
        {label}
      </div>
    );
  }

  const s = STATUS_STYLE[status] ?? STATUS_STYLE.green;
  const t = inferType({ type, pockets, label });
  const spec = TABLE_SPECS[t];
  const { W, H, R, C, pr, spr } = spec;
  const hasPockets = pr > 0;
  const TW = W + 2 * R;
  const TH = H + 2 * R;
  const x0 = R;
  const y0 = R;
  const cx = x0 + W / 2;
  const cy = y0 + H / 2;
  const vertical = orient === "v";
  const id = (name) => `${name}-${uid}`;

  /* Diamond sights sit on the middle of the rail: 7 per long side, 3 per short side. */
  const sights = [];
  if (spec.sights) {
    for (let i = 1; i < 8; i++) {
      if (hasPockets && i === 4) continue;
      const x = x0 + (W * i) / 8;
      sights.push([x, R / 2], [x, TH - R / 2]);
    }
    for (let j = 1; j < 4; j++) {
      const y = y0 + (H * j) / 4;
      sights.push([R / 2, y], [TW - R / 2, y]);
    }
  }

  /* Pocket centres: four corners nudged into the rail, two side pockets on the long rails. */
  const pocketList = hasPockets
    ? [
        [x0 - pr * 0.25, y0 - pr * 0.25, pr],
        [x0 + W + pr * 0.25, y0 - pr * 0.25, pr],
        [x0 - pr * 0.25, y0 + H + pr * 0.25, pr],
        [x0 + W + pr * 0.25, y0 + H + pr * 0.25, pr],
        [cx, y0 - spr * 0.55, spr],
        [cx, y0 + H + spr * 0.55, spr],
      ]
    : [];

  /* Cloth markings per game. */
  const spot = (x, y, r = 0.75) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="rgba(255,255,255,0.75)" />;
  let markings = null;
  if (t === "pool") {
    markings = [spot(x0 + W / 4, cy), spot(x0 + (3 * W) / 4, cy)];
  } else if (t === "karambol") {
    markings = [spot(x0 + W / 4, cy), spot(cx, cy), spot(x0 + (3 * W) / 4, cy)];
  } else if (t === "snooker") {
    const bx = x0 + W * 0.2065;    // baulk line
    const dr = H * 0.164;          // radius of the D
    markings = (
      <>
        <line x1={bx} y1={y0 + C} x2={bx} y2={y0 + H - C} stroke="rgba(255,255,255,0.7)" strokeWidth={0.5} />
        <path d={`M ${bx} ${cy - dr} A ${dr} ${dr} 0 0 0 ${bx} ${cy + dr}`} fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth={0.5} />
        {spot(bx, cy - dr, 0.6)}
        {spot(bx, cy, 0.6)}
        {spot(bx, cy + dr, 0.6)}
        {spot(cx, cy, 0.6)}
        {spot(x0 + W * 0.75, cy, 0.6)}
        {spot(x0 + W * 0.909, cy, 0.6)}
      </>
    );
  }

  /* Label: one line for wide tables, one word per line for tall ones. */
  const lines = vertical ? label.split(" ") : [label];
  const fontSize = vertical ? 15 : 8.5;
  const vbW = vertical ? TH : TW;
  const vbH = vertical ? TW : TH;

  return (
    <svg
      viewBox={`0 0 ${vbW} ${vbH}`}
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label={`${label} (${status})`}
      style={{
        width: "100%",
        height: "100%",
        display: "block",
        overflow: "visible",
        filter: `drop-shadow(0 2px 3px rgba(0,0,0,0.6)) drop-shadow(0 0 9px ${s.glow})`,
        transition: "filter 0.4s ease",
      }}
    >
      <defs>
        <linearGradient id={id("rail")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={spec.rail[0]} />
          <stop offset="1" stopColor={spec.rail[1]} />
        </linearGradient>
        {/* Lamp light over the cloth: brighter centre, darker edges. */}
        <radialGradient id={id("shade")} cx="0.5" cy="0.5" r="0.75">
          <stop offset="0" stopColor="#fff" stopOpacity="0.10" />
          <stop offset="0.55" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.35" />
        </radialGradient>
        <radialGradient id={id("hole")} cx="0.45" cy="0.4" r="0.6">
          <stop offset="0" stopColor="#1c1c1e" />
          <stop offset="1" stopColor="#000" />
        </radialGradient>
        {spec.liner && (
          <linearGradient id={id("liner")} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={spec.liner[0]} />
            <stop offset="1" stopColor={spec.liner[1]} />
          </linearGradient>
        )}
        {spec.grain && (
          <pattern id={id("grain")} width="40" height="3.2" patternUnits="userSpaceOnUse">
            <path d="M0 0.8 Q10 0.4 20 0.9 T40 0.7" stroke="rgba(0,0,0,0.22)" strokeWidth="0.35" fill="none" />
            <path d="M0 2.3 Q12 2.7 22 2.2 T40 2.4" stroke="rgba(255,210,160,0.10)" strokeWidth="0.3" fill="none" />
          </pattern>
        )}
      </defs>

      <g transform={vertical ? `translate(${TH} 0) rotate(90)` : undefined}>
        {/* Rail */}
        <rect x={0} y={0} width={TW} height={TH} rx={R * 0.6} fill={`url(#${id("rail")})`} />
        {spec.grain && <rect x={0} y={0} width={TW} height={TH} rx={R * 0.6} fill={`url(#${id("grain")})`} />}
        <rect x={0.5} y={0.5} width={TW - 1} height={TH - 1} rx={R * 0.6} fill="none" stroke={spec.railEdge} strokeWidth={0.8} />

        {/* Inner bevel between rail and cushion */}
        <rect x={x0 - 1.6} y={y0 - 1.6} width={W + 3.2} height={H + 3.2} rx={1.2} fill={spec.bevel} />

        {/* Cloth */}
        <rect x={x0} y={y0} width={W} height={H} fill={s.felt} style={{ transition: "fill 0.4s ease" }} />

        {/* Cushions: same cloth, darker, with jaws cut at the pockets */}
        {hasPockets ? (
          pocketCushions(spec, x0, y0).map((p, i) => (
            <polygon key={i} points={p} fill="rgba(0,0,0,0.30)" stroke="rgba(0,0,0,0.35)" strokeWidth={0.35} strokeLinejoin="round" />
          ))
        ) : (
          <path
            d={`M${x0} ${y0}h${W}v${H}h${-W}Z M${x0 + C} ${y0 + C}v${H - 2 * C}h${W - 2 * C}v${-(H - 2 * C)}Z`}
            fillRule="evenodd"
            fill="rgba(0,0,0,0.30)"
            stroke="rgba(0,0,0,0.35)"
            strokeWidth={0.35}
          />
        )}

        {/* Lighting over cloth + cushions */}
        <rect x={x0} y={y0} width={W} height={H} fill={`url(#${id("shade")})`} pointerEvents="none" />

        {markings}

        {/* Pockets: metal liner + hole */}
        {pocketList.map(([px, py, r], i) => (
          <g key={i}>
            <circle cx={px} cy={py} r={r + 1.8} fill={`url(#${id("liner")})`} stroke="rgba(0,0,0,0.45)" strokeWidth={0.4} />
            <circle cx={px} cy={py} r={r} fill={`url(#${id("hole")})`} />
          </g>
        ))}

        {/* Diamond sights */}
        {sights.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={0.95} fill={spec.sights} />
        ))}
      </g>

      {/* Label (not rotated) */}
      <text
        x={vbW / 2}
        y={vbH / 2}
        textAnchor="middle"
        dominantBaseline="central"
        fill="rgba(255,255,255,0.94)"
        stroke="rgba(0,0,0,0.45)"
        strokeWidth={vertical ? 2.4 : 1.4}
        paintOrder="stroke"
        style={{ fontFamily: "var(--font-mono, monospace)", fontSize, letterSpacing: "0.06em", textTransform: "uppercase" }}
      >
        {lines.map((ln, i) => (
          <tspan key={i} x={vbW / 2} dy={i === 0 ? `${-((lines.length - 1) * 1.2) / 2}em` : "1.2em"}>
            {ln}
          </tspan>
        ))}
      </text>
    </svg>
  );
};

/* The whole floor plan. Presentation only.
   statuses: optional map of tableId -> "green" | "yellow" | "red" (defaults to green).
   maxWidth: caps the diagram width (centered). */
export const TablePlan = ({ statuses = {}, maxWidth = 560, layout = TABLE_PLAN_LAYOUT }) => (
  <div style={{
    width: "100%",
    maxWidth,
    margin: "0 auto",
    display: "grid",
    gridTemplateColumns: "repeat(4, 1fr)",
    gridTemplateRows: "repeat(4, 1fr)",
    gap: 26,
    aspectRatio: "4 / 4.6",
    padding: 22,
    background: "linear-gradient(160deg, #2a2320, #18120f)",
    border: "1px solid var(--ink-300, #33302c)",
    borderRadius: 14,
    boxSizing: "border-box",
  }}>
    {layout.map(tbl => (
      <div key={tbl.id} style={{ gridColumn: tbl.col, gridRow: tbl.row, minWidth: 0, minHeight: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <TablePlanTable
          label={tbl.label}
          status={tbl.kind === "lounge" ? "lounge" : (statuses[tbl.id] ?? "green")}
          orient={tbl.orient}
          kind={tbl.kind}
          type={tbl.type}
          pockets={tbl.pockets}
        />
      </div>
    ))}
  </div>
);

/* Optional colour legend. */
export const TablePlanLegend = ({ labels = { green: "Free", yellow: "Reserved soon", red: "League game" } }) => (
  <div style={{ display: "flex", gap: 20, flexWrap: "wrap", justifyContent: "center" }}>
    {["green", "yellow", "red"].map(k => (
      <span key={k} style={{ display: "inline-flex", alignItems: "center", gap: 6, fontFamily: "var(--font-mono, monospace)", fontSize: 10, letterSpacing: "0.04em", textTransform: "uppercase", color: "var(--bone-400, #9b968d)" }}>
        <span style={{ width: 12, height: 12, borderRadius: 3, background: STATUS_STYLE[k].felt, flexShrink: 0 }} />
        {labels[k]}
      </span>
    ))}
  </div>
);

export default TablePlan;
