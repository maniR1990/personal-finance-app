"use client";

import { Icon } from "@personalfinance/platform";
import { formatInr } from "../../lib/metrics";
import type { DashboardCategory } from "../../lib/dashboard-types";
import { sumActive } from "./lib/wizard-config";

export function StepContent({
  cats,
  color,
}: {
  cats: DashboardCategory[];
  color: string;
}) {
  if (cats.length === 0) {
    return (
      <p style={{ color: "#4b5563", fontSize: "0.82rem" }}>
        No items found. Run the seed script to populate budget data.
      </p>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
      {cats.map((cat) => {
        const active = cat.items.filter((i) => i.status === "ACTIVE");
        return (
          <div key={cat.id}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "0.4rem",
              }}
            >
              <span
                style={{
                  fontSize: "0.69rem",
                  fontWeight: 700,
                  color: "#6b7280",
                  textTransform: "uppercase",
                  letterSpacing: "0.07em",
                }}
              >
                {cat.name}
              </span>
              <span style={{ fontSize: "0.82rem", fontWeight: 700, color: "white" }}>
                {formatInr(sumActive([cat]))}
              </span>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "0.2rem" }}>
              {active.map((item) => (
                <div
                  key={item.id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    padding: "0.38rem 0.6rem",
                    background: "#0f172a",
                    borderRadius: "0.375rem",
                    borderLeft: `3px solid ${color}`,
                  }}
                >
                  <div>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.35rem",
                        flexWrap: "wrap",
                      }}
                    >
                      <span style={{ color: "#e5e7eb", fontSize: "0.8rem" }}>{item.name}</span>
                      {item.isAuto && (
                        <span
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "0.18rem",
                            fontSize: "0.58rem",
                            fontWeight: 700,
                            color,
                            background: `${color}22`,
                            padding: "0.1rem 0.3rem",
                            borderRadius: "999px",
                            letterSpacing: "0.05em",
                          }}
                        >
                          <Icon name="lightning" size="xs" weight="fill" />
                          AUTO
                        </span>
                      )}
                    </div>
                    {item.notes ? (
                      <div style={{ color: "#374151", fontSize: "0.68rem", marginTop: "0.1rem" }}>
                        {item.notes}
                      </div>
                    ) : null}
                  </div>
                  <span
                    style={{
                      color: "#f3f4f6",
                      fontWeight: 600,
                      fontSize: "0.8rem",
                      whiteSpace: "nowrap",
                      marginLeft: "0.75rem",
                    }}
                  >
                    {formatInr(item.plannedAmount)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
