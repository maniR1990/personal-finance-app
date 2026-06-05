"use client";

import { CashFlowSection } from "../../../components/dashboard/CashFlowSection";
import { SweepHistoryCard } from "../../../components/reports/SweepHistoryCard";
import { BentoCard } from "../../../components/bento";

export default function ReportsPage() {
  return (
    <div className="pf-bento-canvas">
      <header className="pf-settings-header">
        <h1 className="pf-heading-2" style={{ margin: 0 }}>Reports</h1>
        <p className="pf-caption" style={{ margin: "0.25rem 0 0" }}>
          Review your cash flow and transaction history
        </p>
      </header>

      <BentoCard variant="primary" title="Cash Flow">
        <CashFlowSection />
      </BentoCard>

      <BentoCard variant="primary" title="Sweep History">
        <SweepHistoryCard />
      </BentoCard>
    </div>
  );
}
