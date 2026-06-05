import { TableSectionShell } from "../../components/premium-fallback";
import { BudgetDataTable } from "./BudgetDataTable";

type PageProps = {
  searchParams?: Promise<{ fault?: string }>;
};

export default async function DataDemoPage(props: PageProps) {
  const sp = props.searchParams ? await props.searchParams : undefined;

  return (
    <main className="min-h-dvh bg-stone-50/85 px-5 py-10 sm:px-8 dark:bg-zinc-950">
      <div className="mx-auto max-w-4xl space-y-8">
        <header className="space-y-1">
          <p className="text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-stone-400 dark:text-zinc-500">
            Premium data shell
          </p>
          <h1 className="text-xl font-semibold tracking-tight text-stone-900 dark:text-zinc-100">
            Excel-style budget table
          </h1>
          <p className="max-w-prose pt-1 text-[0.875rem] leading-relaxed text-stone-500 dark:text-zinc-400">
            Keyboard grid navigation, inline edit (Enter / Esc), row drag-and-drop,
            optimistic saves, plus{" "}
            <kbd className="rounded border border-stone-200 bg-white px-1 py-0.5 text-[0.7rem] dark:border-zinc-700 dark:bg-zinc-900">
              ⌘K
            </kbd>{" "}
            for commands. Add{" "}
            <code className="rounded bg-stone-100 px-1 py-0.5 text-[0.65rem] dark:bg-zinc-800">
              ?fault=1
            </code>{" "}
            to test the error card.
          </p>
        </header>

        <TableSectionShell>
          <BudgetDataTable simulateFault={sp?.fault === "1"} />
        </TableSectionShell>
      </div>
    </main>
  );
}
