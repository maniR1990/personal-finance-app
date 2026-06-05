"use client";

import { useRouter } from "next/navigation";
import { compactInr } from "../../lib/metrics";

export type RoutingSegment = { label: string; value: number; color: string; slug: string };

const VB = 240;
const CX = VB / 2;
const CY = VB / 2;
const OUTER_R = 108;
const INNER_R = 70;
const GAP = 1.5;

function polar(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function arcPath(
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  startDeg: number,
  sweepDeg: number,
): string {
  const endDeg = startDeg + sweepDeg;
  const large = sweepDeg > 180 ? 1 : 0;
  const o1 = polar(cx, cy, outerR, startDeg);
  const o2 = polar(cx, cy, outerR, endDeg);
  const i2 = polar(cx, cy, innerR, endDeg);
  const i1 = polar(cx, cy, innerR, startDeg);
  const f = (v: number) => v.toFixed(3);
  return [
    `M ${f(o1.x)} ${f(o1.y)}`,
    `A ${outerR} ${outerR} 0 ${large} 1 ${f(o2.x)} ${f(o2.y)}`,
    `L ${f(i2.x)} ${f(i2.y)}`,
    `A ${innerR} ${innerR} 0 ${large} 0 ${f(i1.x)} ${f(i1.y)}`,
    "Z",
  ].join(" ");
}

export function RoutingDonutChart({
  segments,
  totalIncome,
  hoveredSlug,
  onHoverChange,
}: {
  segments: RoutingSegment[];
  totalIncome: number;
  hoveredSlug: string | null;
  onHoverChange: (slug: string | null) => void;
}) {
  const router = useRouter();

  // Use the larger of totalIncome or total planned so arcs stay within 360°
  // when budget categories exceed the configured income.
  const totalAllocated = segments.reduce((s, seg) => s + seg.value, 0);
  const denominator = Math.max(totalIncome, totalAllocated, 1);

  let cumAngle = 0;
  const arcs = segments.map((seg) => {
    const available = Math.max(0, 360 - cumAngle);
    const fullSweep = Math.min((seg.value / denominator) * 360, available);
    const sweep = Math.max(0, fullSweep - GAP);
    const start = cumAngle + GAP / 2;
    cumAngle += fullSweep;
    return { ...seg, start, sweep };
  });

  const hoveredSeg = hoveredSlug ? segments.find((s) => s.slug === hoveredSlug) : null;

  return (
    <svg viewBox={`0 0 ${VB} ${VB}`} aria-hidden style={{ display: "block", width: "100%", maxWidth: "100%", height: "auto" }}>
      <circle
        cx={CX}
        cy={CY}
        r={(OUTER_R + INNER_R) / 2}
        fill="none"
        stroke="var(--pf-color-bg-surface)"
        strokeWidth={OUTER_R - INNER_R}
      />
      {arcs.map((arc, i) =>
        arc.sweep > 0 ? (
          <path
            key={arc.label + String(i)}
            d={arcPath(CX, CY, OUTER_R, INNER_R, arc.start, arc.sweep)}
            fill={arc.color}
            opacity={hoveredSlug === null || hoveredSlug === arc.slug ? 1 : 0.35}
            style={{ cursor: "pointer", transition: "opacity 0.15s" }}
            onMouseEnter={() => onHoverChange(arc.slug)}
            onMouseLeave={() => onHoverChange(null)}
            onClick={() => router.push(`/dashboard/routing/${arc.slug}`)}
          />
        ) : null,
      )}
      {hoveredSeg ? (
        <>
          <text
            x={CX}
            y={CY - 9}
            textAnchor="middle"
            fill="var(--pf-color-text-muted)"
            fontSize="11"
            fontWeight="500"
          >
            {hoveredSeg.label}
          </text>
          <text
            x={CX}
            y={CY + 13}
            textAnchor="middle"
            fill="var(--pf-color-text-primary)"
            fontSize="17"
            fontWeight="700"
          >
            {compactInr(hoveredSeg.value)}
          </text>
        </>
      ) : (
        <>
          <text
            x={CX}
            y={CY - 9}
            textAnchor="middle"
            fill="var(--pf-color-text-muted)"
            fontSize="11"
            fontWeight="500"
          >
            routed
          </text>
          <text
            x={CX}
            y={CY + 13}
            textAnchor="middle"
            fill="var(--pf-color-text-primary)"
            fontSize="17"
            fontWeight="700"
          >
            {compactInr(totalAllocated)}
          </text>
        </>
      )}
    </svg>
  );
}
