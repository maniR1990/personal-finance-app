import type { CashFlowRow } from "./dashboard-types";

export function exportTransactionsCsv(rows: CashFlowRow[], filename = "transactions.csv"): void {
  const headers = ["Date", "Description", "Category", "Subcategory", "Account", "Type", "Amount (₹)"];
  const body = rows.map((r) =>
    [
      r.entryDate.toLocaleDateString("en-IN"),
      `"${r.description.replace(/"/g, '""')}"`,
      r.categoryName ?? "",
      r.subcategoryName ?? "",
      r.accountName,
      r.type,
      r.type === "EXPENSE" ? -r.amount : r.amount,
    ].join(","),
  );
  const csv = [headers.join(","), ...body].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
