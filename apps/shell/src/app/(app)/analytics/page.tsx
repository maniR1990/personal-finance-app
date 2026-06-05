"use client";

import dynamic from "next/dynamic";

const AnalyticsPageClient = dynamic(
  () => import("./AnalyticsPageClient").then((m) => m.AnalyticsPageClient),
  {
    ssr: false,
    loading: () => (
      <div className="pf-bento-canvas">
        <p className="pf-caption">Loading analytics…</p>
      </div>
    ),
  },
);

export default function AnalyticsPage() {
  return <AnalyticsPageClient />;
}
