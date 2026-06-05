import { RoutingCategoryClient } from "./RoutingCategoryClient";

export default async function RoutingCategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  return <RoutingCategoryClient category={category} />;
}
