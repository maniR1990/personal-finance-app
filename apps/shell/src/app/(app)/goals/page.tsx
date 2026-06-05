import { Suspense } from "react";
import { GoalsPageClient } from "./GoalsPageClient";

export default function GoalsPage() {
  return (
    <Suspense fallback={<p className="pf-caption">Loading goals…</p>}>
      <GoalsPageClient />
    </Suspense>
  );
}
