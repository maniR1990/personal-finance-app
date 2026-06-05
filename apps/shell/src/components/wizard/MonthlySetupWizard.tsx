"use client";

import { useEffect, useMemo, useState } from "react";
import { Button, Dialog, DialogContent, Icon } from "@personalfinance/platform";
import { usePlanBootContext } from "../../providers/PlanBootProvider";
import { formatInr } from "../../lib/metrics";
import { STEP_META, sumActive, type Segment } from "./lib/wizard-config";
import { DonutChart } from "./DonutChart";
import { ROUTING_SLOTS } from "../../lib/category-routing";
import { StepContent } from "./StepContent";

type WizardProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function MonthlySetupWizard({ open, onOpenChange }: WizardProps) {
  const { data } = usePlanBootContext();
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (open) setStep(0);
  }, [open]);

  const { investmentCats, insuranceCats, subscriptionCats, householdCats, sinkingCats } =
    useMemo(() => {
      const cats = data?.plan.categories ?? [];
      const slotFilter = (slug: string) => ROUTING_SLOTS.find((s) => s.slug === slug)!.filter;
      return {
        investmentCats:   slotFilter("investments")(cats),
        insuranceCats:    slotFilter("insurance")(cats),
        subscriptionCats: slotFilter("subscriptions")(cats),
        householdCats:    slotFilter("household")(cats),
        sinkingCats:      slotFilter("sinking")(cats),
      };
    }, [data]);

  const totalIncome = data?.plan.totalIncome ?? 0;
  const invTotal = sumActive(investmentCats);
  const insTotal = sumActive(insuranceCats);
  const subTotal = sumActive(subscriptionCats);
  const hhTotal = sumActive(householdCats);
  const sfTotal = sumActive(sinkingCats);

  const fixedTotal = invTotal + insTotal + subTotal;
  const afterFixed = totalIncome - fixedTotal;
  const afterHH = afterFixed - hhTotal;
  const surplus = afterHH - sfTotal;

  const donutSegments: Segment[] = [
    { label: "Investments", value: invTotal, color: "#4ade80" },
    { label: "Insurance", value: insTotal, color: "#a78bfa" },
    { label: "Subscriptions", value: subTotal, color: "#f59e0b" },
    { label: "Household", value: hhTotal, color: "#60a5fa" },
    { label: "Sinking Funds", value: sfTotal, color: "#34d399" },
    { label: "Surplus", value: Math.max(0, surplus), color: "#334155" },
  ].filter((s) => s.value > 0);

  const steps = [
    {
      ...STEP_META[0],
      cats: [...investmentCats, ...insuranceCats, ...subscriptionCats],
      total: fixedTotal,
      remaining: afterFixed,
    },
    {
      ...STEP_META[1],
      cats: householdCats,
      total: hhTotal,
      remaining: afterHH,
    },
    {
      ...STEP_META[2],
      cats: sinkingCats,
      total: sfTotal,
      remaining: surplus,
    },
  ] as const;

  const current = steps[step];
  const isFirst = step === 0;
  const isLast = step === steps.length - 1;

  if (!current) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent hideClose style={{ maxWidth: "56rem", width: "100%", padding: 0 }}>
        {/* ── Header ── */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "0.875rem 1.5rem",
            borderBottom: "1px solid #1e293b",
            background: "#0b1120",
            borderRadius: "0.75rem 0.75rem 0 0",
          }}
        >
          <span style={{ fontWeight: 700, color: "white", fontSize: "0.95rem" }}>
            Monthly Setup Wizard
          </span>
          <div style={{ textAlign: "center" }}>
            <div
              style={{
                fontSize: "0.6rem",
                color: "#4b5563",
                textTransform: "uppercase",
                letterSpacing: "0.1em",
              }}
            >
              STEP
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.35rem",
                fontWeight: 700,
                color: "#60a5fa",
                fontSize: "0.82rem",
              }}
            >
              <Icon name={current.icon} size="sm" weight="duotone" />
              {step + 1}/{steps.length}: {current.title}
            </div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div
              style={{
                fontSize: "0.6rem",
                color: "#4b5563",
                textTransform: "uppercase",
                letterSpacing: "0.1em",
              }}
            >
              REMAINING&nbsp;&nbsp;TOTAL
            </div>
            <div
              style={{
                fontWeight: 700,
                fontSize: "0.88rem",
                color: current.remaining < 0 ? "#f87171" : "#4ade80",
              }}
            >
              {formatInr(current.remaining)}
              <span style={{ color: "#334155", fontWeight: 400, marginLeft: "0.5rem" }}>
                {formatInr(totalIncome)}
              </span>
            </div>
          </div>
        </div>

        {/* ── Body: chart + content ── */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "196px 1fr",
            gap: "1.5rem",
            padding: "1.25rem 1.5rem",
            alignItems: "start",
          }}
        >
          {/* Left: donut + legend */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "0.75rem",
            }}
          >
            <DonutChart segments={donutSegments} totalIncome={totalIncome} />
            <div style={{ display: "flex", flexDirection: "column", gap: "0.28rem", width: "100%" }}>
              {donutSegments.map((seg) => (
                <div key={seg.label} style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                  <div
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: 2,
                      background: seg.color,
                      flexShrink: 0,
                    }}
                  />
                  <span style={{ fontSize: "0.67rem", color: "#6b7280", flex: 1 }}>
                    {seg.label}
                  </span>
                  <span style={{ fontSize: "0.67rem", color: "#d1d5db", fontWeight: 600 }}>
                    {formatInr(seg.value)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Right: step items */}
          <div style={{ maxHeight: "28rem", overflowY: "auto" }}>
            <p
              style={{
                color: "#6b7280",
                fontSize: "0.77rem",
                marginBottom: "1rem",
                lineHeight: 1.55,
              }}
            >
              {current.subtitle}
            </p>
            <StepContent cats={current.cats} color={current.color} />
            <div
              style={{
                marginTop: "1rem",
                padding: "0.5rem 0.75rem",
                background: "#1e293b",
                borderRadius: "0.5rem",
                display: "flex",
                justifyContent: "space-between",
              }}
            >
              <span style={{ color: "#6b7280", fontSize: "0.78rem" }}>Step total</span>
              <span style={{ color: "white", fontWeight: 700, fontSize: "0.82rem" }}>
                {formatInr(current.total)}
              </span>
            </div>
          </div>
        </div>

        {/* ── Step dots ── */}
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: "0.5rem",
            padding: "0.5rem 0 0.25rem",
          }}
        >
          {steps.map((s, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Go to step ${i + 1}: ${s.title}`}
              onClick={() => setStep(i)}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 22,
                height: 22,
                borderRadius: "50%",
                border: i === step ? "none" : "1px solid #374151",
                cursor: "pointer",
                background: i === step ? "#1e293b" : "transparent",
                padding: 0,
                color: i === step ? s.color : "#374151",
                transition: "color 0.15s, background 0.15s",
              }}
            >
              <Icon name={s.icon} size="sm" weight={i === step ? "duotone" : "regular"} />
            </button>
          ))}
        </div>

        {/* ── Footer ── */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "0.875rem 1.5rem",
            borderTop: "1px solid #1e293b",
          }}
        >
          <Button
            type="button"
            variant="text"
            startIcon={isFirst ? undefined : <Icon name="arrowLeft" size="sm" />}
            onClick={() => (isFirst ? onOpenChange(false) : setStep(step - 1))}
          >
            {isFirst ? "Close" : "Back"}
          </Button>

          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            {isLast && (
              <span style={{ fontSize: "0.73rem", color: surplus >= 0 ? "#4ade80" : "#f87171" }}>
                Surplus: {formatInr(Math.max(0, surplus))}
              </span>
            )}
            <Button
              type="button"
              endIcon={
                isLast ? (
                  <Icon name="checkCircle" size="sm" weight="fill" />
                ) : (
                  <Icon name="arrowRight" size="sm" />
                )
              }
              onClick={() => {
                if (isLast) {
                  setStep(0);
                  onOpenChange(false);
                } else {
                  setStep(step + 1);
                }
              }}
            >
              {isLast ? "Done" : "Next"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
