"use client";

import { formatInr } from "../../lib/metrics";
import { DONUT_RADIUS, DONUT_STROKE_WIDTH, type Segment } from "./lib/wizard-config";

const r = DONUT_RADIUS;
const sw = DONUT_STROKE_WIDTH;
const SIZE = (r + sw) * 2 + 4;
const CX = SIZE / 2;
const CY = SIZE / 2;
const CIRC = 2 * Math.PI * r;

export function DonutChart({
  segments,
  totalIncome,
}: {
  segments: Segment[];
  totalIncome: number;
}) {
  let cumAngle = 0;

  return (
    <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`} aria-hidden>
      <circle cx={CX} cy={CY} r={r} fill="none" stroke="#1e293b" strokeWidth={sw} />
      <g transform={`translate(${CX},${CY})`}>
        {totalIncome > 0 &&
          segments.map((seg, i) => {
            const angle = (seg.value / totalIncome) * 360;
            const len = (seg.value / totalIncome) * CIRC;
            const el = (
              <circle
                key={seg.label + String(i)}
                r={r}
                cx={0}
                cy={0}
                fill="none"
                stroke={seg.color}
                strokeWidth={sw}
                strokeDasharray={`${len} ${CIRC - len}`}
                transform={`rotate(${cumAngle - 90})`}
              />
            );
            cumAngle += angle;
            return el;
          })}
      </g>
      <text x={CX} y={CY - 3} textAnchor="middle" fill="white" fontSize="10" fontWeight="bold">
        {formatInr(totalIncome)}
      </text>
      <text x={CX} y={CY + 12} textAnchor="middle" fill="#6b7280" fontSize="8">
        Total Income
      </text>
    </svg>
  );
}
