import { formatInr } from "@/lib/metrics";

type Props = {
  totalPlanned: number;
  totalActual: number;
  totalVariance: number;
  loading: boolean;
};

export function StatsCard({ totalPlanned, totalActual, totalVariance, loading }: Props) {
  return (
    <div className="pf-bento-card pf-rc-stats">
      <div className="pf-bento-card__header">
        <p className="pf-bento-card__title">Summary</p>
      </div>
      <div className="pf-bento-card__body">
        {loading ? (
          <p className="pf-caption">Loading…</p>
        ) : (
          <div className="pf-rc-stats__grid">
            <div className="pf-rc-stat">
              <span className="pf-rc-stat__label">Planned</span>
              <span className="pf-rc-stat__value">{formatInr(totalPlanned)}</span>
            </div>
            <div className="pf-rc-stat">
              <span className="pf-rc-stat__label">Actual</span>
              <span className="pf-rc-stat__value">{formatInr(totalActual)}</span>
            </div>
            <div className={`pf-rc-stat ${totalVariance > 0 ? "pf-rc-stat--over" : ""}`}>
              <span className="pf-rc-stat__label">Variance</span>
              <span className="pf-rc-stat__value">
                {totalVariance > 0 ? "+" : totalVariance < 0 ? "-" : ""}
                {formatInr(Math.abs(totalVariance))}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
