"use client";

import { memo } from "react";
import Link from "next/link";
import { Icon, donutColorForIndex } from "@personalfinance/platform";
import { formatInr } from "../../lib/metrics";

export type BarMeta = {
  label: string;
  slug: string;
  icon: "chartPie" | "shieldCheck" | "lightning" | "wallet" | "piggyBank" | "target";
  isAuto: boolean;
  colorIdx: number;
};

export const BAR_META: BarMeta[] = [
  { label: "Investments",   slug: "investments",   icon: "chartPie",    isAuto: true,  colorIdx: 0 },
  { label: "Insurance",     slug: "insurance",     icon: "shieldCheck", isAuto: true,  colorIdx: 1 },
  { label: "Subscriptions", slug: "subscriptions", icon: "lightning",   isAuto: true,  colorIdx: 2 },
  { label: "Household",     slug: "household",     icon: "wallet",      isAuto: false, colorIdx: 3 },
  { label: "Sinking",       slug: "sinking",       icon: "piggyBank",   isAuto: false, colorIdx: 4 },
  { label: "Surplus",       slug: "remaining",     icon: "target",      isAuto: false, colorIdx: 5 },
];

type TrackCardProps = {
  bar: BarMeta;
  planned: number;
  actual: number;
  onHoverChange: (slug: string | null) => void;
};

export const TrackCard = memo(function TrackCard({
  bar,
  planned,
  actual,
  onHoverChange,
}: TrackCardProps) {
  const isSurplus = bar.slug === "remaining";
  const color = donutColorForIndex(bar.colorIdx);
  const isOver = !isSurplus && planned > 0 && actual > planned;
  const remaining = Math.max(0, planned - actual);

  function subtitle() {
    if (isSurplus) return "Unallocated surplus";
    if (isOver) return `${formatInr(actual)} spent · over by ${formatInr(actual - planned)}`;
    if (actual > 0) return `${formatInr(actual)} spent · ${formatInr(remaining)} left`;
    return `untouched · ${formatInr(planned)} reserved`;
  }

  return (
    <Link
      href={`/dashboard/routing/${bar.slug}`}
      className="pf-rp__ledger-row pf-rp__ledger-row--link"
      onMouseEnter={() => onHoverChange(bar.slug)}
      onMouseLeave={() => onHoverChange(null)}
    >
      <span className="pf-rp__ledger-dot" style={{ background: color }} />
      <span
        className="pf-rp__ledger-icon"
        style={{ color, background: `color-mix(in srgb, ${color} 22%, transparent)` }}
      >
        <Icon name={bar.icon} size="sm" weight="duotone" />
      </span>
      <span className="pf-rp__ledger-info">
        <span className="pf-rp__ledger-name">{bar.label}</span>
        <span className={`pf-rp__ledger-sub${isOver ? " pf-rp__ledger-sub--over" : ""}`}>
          {subtitle()}
        </span>
      </span>
      <span className={`pf-rp__ledger-amount${isOver ? " pf-rp__ledger-amount--over" : ""}`}>
        {formatInr(planned)}
      </span>
    </Link>
  );
});
