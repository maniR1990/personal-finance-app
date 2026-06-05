import { Suspense } from "react";
import { GoalDetailClient } from "./GoalDetailClient";

export default async function GoalDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <Suspense fallback={<p className="pf-caption">Loading goal…</p>}>
      <GoalDetailClient itemId={id} />
    </Suspense>
  );
}
