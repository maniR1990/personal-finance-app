import { Icon, donutColorForIndex } from "@personalfinance/platform";
import { formatInr } from "@/lib/metrics";
import type { CategoryConfig } from "../_lib/config";

function incomeBarColor(pct: number): string {
  if (pct >= 60) return "var(--pf-color-error)";
  if (pct >= 40) return "var(--pf-color-warning, #f59e0b)";
  return "var(--pf-color-success)";
}

type Props = {
  config: CategoryConfig;
  totalPlanned: number;
  totalIncome: number;
  itemCount: number;
  loading: boolean;
  isDefaultView: boolean;
};

export function OverviewCard({ config, totalPlanned, totalIncome, itemCount, loading, isDefaultView }: Props) {
  const color = donutColorForIndex(config.colorIdx);
  const incomePct = totalIncome > 0 ? Math.min(100, Math.round((totalPlanned / totalIncome) * 100)) : null;
  return (
    <div className="pf-bento-card pf-rc-overview">
      <div className="pf-bento-card__body pf-rc-overview__body">
        <div className="pf-rc-overview__header">
          <span className="pf-routing-detail__icon" style={{ color }}>
            <Icon name={config.icon} size="lg" weight="duotone" />
          </span>
          <div>
            <h1 className="pf-heading-2" style={{ margin: 0, color }}>{config.title}</h1>
            <p className="pf-caption" style={{ margin: "0.25rem 0 0" }}>
              {loading
                ? "Loading…"
                : isDefaultView
                ? "Showing default values — edit and save to apply"
                : `${itemCount} active item${itemCount !== 1 ? "s" : ""} this month`}
            </p>
          </div>
        </div>
        {incomePct !== null && totalIncome > 0 && (
          <div className="pf-rc-overview__bar">
            <div className="pf-rc-overview__bar-header">
              <span className="pf-rc-overview__bar-label">{incomePct}% of monthly income</span>
              <span className="pf-rc-overview__bar-amounts">{formatInr(totalPlanned)} of {formatInr(totalIncome)}</span>
            </div>
            <div className="pf-rc-overview__bar-track">
              <div
                className="pf-rc-overview__bar-fill"
                style={{ width: `${incomePct}%`, background: incomeBarColor(incomePct) }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
