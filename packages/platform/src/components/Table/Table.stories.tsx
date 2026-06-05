import type { Meta, StoryObj } from "@storybook/react";
import { useMemo, useState } from "react";
import { Button } from "../Button";
import { Input } from "../Input";
import { booleanArg, radioArg, textArg } from "../../storybook/argTypes";
import { tableResponsiveModes } from "./Table.types";
import { atomParameters, playgroundParameters } from "../../storybook/parameters";
import { TableActionMenu } from "../TableActionMenu";
import {
  Table,
  TableBody,
  TableCell,
  TableElement,
  TableHeader,
  TablePagination,
  TableRow,
  TableScroll,
  TableToolbar,
  TableExpanderButton,
  TableSortableBody,
} from "./index";
import { useOptimisticList } from "../../hooks/useOptimisticList";

type AccountRow = {
  id: string;
  name: string;
  type: string;
  balance: number;
};

const allRows: AccountRow[] = [
  { id: "1", name: "Everyday checking", type: "Checking", balance: 4250.32 },
  { id: "2", name: "Emergency fund", type: "Savings", balance: 12800 },
  { id: "3", name: "Travel rewards", type: "Credit", balance: -420.15 },
  { id: "4", name: "Brokerage", type: "Investment", balance: 50210.88 },
  { id: "5", name: "Rent escrow", type: "Savings", balance: 2400 },
  { id: "6", name: "Side hustle", type: "Checking", balance: 890.5 },
  { id: "7", name: "Health FSA", type: "Savings", balance: 650 },
];

const meta: Meta<typeof Table> = {
  title: "Platform/Components/Table",
  component: Table,
  tags: ["autodocs"],
  parameters: atomParameters,
  args: {
    striped: true,
    stickyHeader: false,
    stickyHeaderOffset: "",
    compact: false,
    responsive: "scroll",
  },
  argTypes: {
    striped: booleanArg("Alternate row background"),
    stickyHeader: booleanArg("Pin header while scrolling"),
    stickyHeaderOffset: textArg(
      'Sticky `top` offset (e.g. "48px" below a fixed nav). Leave empty for 0.',
      "Appearance",
    ),
    compact: booleanArg("Reduced cell padding"),
    responsive: radioArg(
      tableResponsiveModes,
      "scroll = horizontal pan; stack = cards under 640px with dataLabel",
    ),
  },
};

export default meta;

type Story = StoryObj<typeof Table>;

function AccountsDataTable({
  striped,
  stickyHeader,
  stickyHeaderOffset,
  compact,
  responsive = "scroll",
}: {
  striped?: boolean;
  stickyHeader?: boolean;
  stickyHeaderOffset?: string;
  compact?: boolean;
  responsive?: "scroll" | "stack";
}) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(5);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return allRows;
    return allRows.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.type.toLowerCase().includes(q),
    );
  }, [search]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, pageCount - 1);
  const slice = filtered.slice(
    safePage * pageSize,
    safePage * pageSize + pageSize,
  );

  return (
    <Table
      striped={striped}
      stickyHeader={stickyHeader}
      stickyHeaderOffset={
        stickyHeaderOffset != null && stickyHeaderOffset !== ""
          ? stickyHeaderOffset
          : undefined
      }
      compact={compact}
      responsive={responsive}
    >
      <TableToolbar
        title="Accounts"
        description="Balances and types across your workspace."
        actions={
          <>
            <Input
              placeholder="Search accounts…"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(0);
              }}
              aria-label="Search accounts"
            />
            <Button variant="contained">Add account</Button>
          </>
        }
      />
      <TableScroll>
        <TableElement>
          <TableHeader>
            <TableRow>
              <TableCell header>Name</TableCell>
              <TableCell header>Type</TableCell>
              <TableCell header align="right" numeric>
                Balance
              </TableCell>
              <TableCell header align="right">
                Actions
              </TableCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            {slice.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4}>No accounts match your search.</TableCell>
              </TableRow>
            ) : (
              slice.map((row, index) => (
                <TableRow key={row.id} selected={index === 0}>
                  <TableCell dataLabel="Name">{row.name}</TableCell>
                  <TableCell dataLabel="Type">{row.type}</TableCell>
                  <TableCell dataLabel="Balance" align="right" numeric>
                    {row.balance.toLocaleString("en-US", {
                      style: "currency",
                      currency: "USD",
                    })}
                  </TableCell>
                  <TableCell dataLabel="Actions" align="right">
                    <TableActionMenu
                      triggerLabel={`Actions for ${row.name}`}
                      items={[
                        { value: "edit", label: "Edit" },
                        { value: "archive", label: "Archive" },
                        {
                          value: "delete",
                          label: "Delete",
                          destructive: true,
                        },
                      ]}
                      onSelect={() => {}}
                    />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </TableElement>
      </TableScroll>
      <TablePagination
        page={safePage}
        pageCount={pageCount}
        pageSize={pageSize}
        totalRows={filtered.length}
        onPageChange={setPage}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setPage(0);
        }}
      />
    </Table>
  );
}

export const Playground: Story = {
  parameters: playgroundParameters,
  render: (args) => <AccountsDataTable {...args} />,
};

export const Empty: Story = {
  render: () => (
    <Table>
      <TableToolbar title="Transactions" description="No data yet." />
      <TableScroll>
        <TableElement>
          <TableHeader>
            <TableRow>
              <TableCell header>Date</TableCell>
              <TableCell header>Description</TableCell>
              <TableCell header align="right" numeric>
                Amount
              </TableCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell colSpan={3}>
                Import transactions or connect an account to get started.
              </TableCell>
            </TableRow>
          </TableBody>
        </TableElement>
      </TableScroll>
      <TablePagination
        page={0}
        pageCount={1}
        pageSize={10}
        totalRows={0}
        onPageChange={() => {}}
      />
    </Table>
  ),
};

type Category = {
  id: string;
  name: string;
  budget: number;
  subs: { name: string; amount: number }[];
};

const categories: Category[] = [
  {
    id: "food",
    name: "Food & dining",
    budget: 800,
    subs: [
      { name: "Groceries", amount: 420 },
      { name: "Restaurants", amount: 210 },
    ],
  },
  {
    id: "home",
    name: "Home",
    budget: 1400,
    subs: [
      { name: "Rent", amount: 1200 },
      { name: "Utilities", amount: 140 },
    ],
  },
];

export const ExpandableCategories: Story = {
  parameters: { controls: { disable: true } },
  render: function ExpandableCategoriesStory() {
    const [expanded, setExpanded] = useState<Record<string, boolean>>({
      food: true,
      home: false,
    });

    return (
      <Table striped={false} stickyHeader>
        <TableToolbar
          title="Budget categories"
          description="Expand a category to see sub-categories."
        />
        <TableScroll>
          <TableElement>
            <TableHeader>
              <TableRow>
                <TableCell header>Category</TableCell>
                <TableCell header align="right" numeric>
                  Budget
                </TableCell>
                <TableCell header align="right" numeric>
                  Sub-total
                </TableCell>
                <TableCell header align="right">
                  {/* expand column */}
                </TableCell>
              </TableRow>
            </TableHeader>
            <TableBody>
              {categories.map((cat) => {
                const subTotal = cat.subs.reduce((a, s) => a + s.amount, 0);
                return (
                  <TableRow
                    key={cat.id}
                    expanded={expanded[cat.id]}
                    onExpandedChange={(open) =>
                      setExpanded((s) => ({ ...s, [cat.id]: open }))
                    }
                    nestedColSpan={4}
                    nested={
                      <ul className="pf-table__nested-list">
                        {cat.subs.map((s) => (
                          <li key={s.name}>
                            <span>{s.name}</span>
                            <span className="pf-amount">
                              {s.amount.toLocaleString("en-US", {
                                style: "currency",
                                currency: "USD",
                              })}
                            </span>
                          </li>
                        ))}
                      </ul>
                    }
                  >
                    <TableCell dataLabel="Category">
                      <TableExpanderButton
                        label={`Show sub-categories for ${cat.name}`}
                      />
                      {cat.name}
                    </TableCell>
                    <TableCell dataLabel="Budget" align="right" numeric>
                      {cat.budget.toLocaleString("en-US", {
                        style: "currency",
                        currency: "USD",
                      })}
                    </TableCell>
                    <TableCell dataLabel="Sub-total" align="right" numeric>
                      {subTotal.toLocaleString("en-US", {
                        style: "currency",
                        currency: "USD",
                      })}
                    </TableCell>
                    <TableCell align="right" dataLabel="">
                      {/* actions placeholder */}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </TableElement>
        </TableScroll>
      </Table>
    );
  },
};

export const InlineEdit: Story = {
  parameters: { controls: { disable: true } },
  render: function InlineEditStory() {
    const [rows, setRows] = useState([
      { id: "1", name: "Checking", balance: "4,250.32" },
      { id: "2", name: "Savings", balance: "12,800.00" },
    ]);

    return (
      <Table compact>
        <TableToolbar title="Inline edit" description="Double-click a name or use the edit control." />
        <TableScroll>
          <TableElement>
            <TableHeader>
              <TableRow>
                <TableCell header>Account</TableCell>
                <TableCell header align="right">
                  Balance (display)
                </TableCell>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.id}>
                  <TableCell
                    dataLabel="Account"
                    editable
                    editTrigger="button"
                    editTriggerLabel={`Edit name for ${row.name}`}
                    editValue={row.name}
                    onEditCommit={(name) =>
                      setRows((r) =>
                        r.map((x) => (x.id === row.id ? { ...x, name } : x)),
                      )
                    }
                  >
                    {row.name}
                  </TableCell>
                  <TableCell dataLabel="Balance" align="right">
                    ${row.balance}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </TableElement>
        </TableScroll>
      </Table>
    );
  },
};

type BudgetLine = {
  id: string;
  category: string;
  planned: string;
  actual: string;
};

const budgetSeed: BudgetLine[] = [
  { id: "1", category: "Groceries", planned: "8,000", actual: "6,200" },
  { id: "2", category: "Transport", planned: "4,000", actual: "5,850" },
  { id: "3", category: "Dining out", planned: "3,500", actual: "2,100" },
  { id: "4", category: "Subscriptions", planned: "3,100", actual: "3,540" },
];

export const ExcelWorkflow: Story = {
  name: "Excel workflow (keyboard · drag · optimistic)",
  parameters: { controls: { disable: true } },
  render: function ExcelWorkflowStory() {
    const { items, reorderByIds, updateItem, isPending } =
      useOptimisticList<BudgetLine>(budgetSeed, {
        onPersist: async () => {
          await new Promise((r) => setTimeout(r, 280));
        },
        errorMessage: "Could not write to the local database.",
      });

    return (
      <Table keyboardNavigation striped>
        <TableToolbar
          title="Budget lines"
          description={
            isPending
              ? "Saving…"
              : "Tab / arrows move cells · Enter or F2 edits · Enter saves · Esc cancels · drag the grip · ⌘K in shell app"
          }
        />
        <TableScroll>
          <TableElement>
            <TableHeader>
              <TableRow>
                <TableCell header aria-label="Reorder" />
                <TableCell header>Category</TableCell>
                <TableCell header align="right">
                  Planned (₹)
                </TableCell>
                <TableCell header align="right">
                  Actual (₹)
                </TableCell>
              </TableRow>
            </TableHeader>
            <TableSortableBody
              itemIds={items.map((r) => r.id)}
              onReorder={reorderByIds}
            >
              {items.map((row) => (
                <TableRow key={row.id} sortableId={row.id}>
                  <TableCell
                    dataLabel="Category"
                    editable
                    editTrigger="button"
                    navCol={0}
                    editValue={row.category}
                    onEditCommit={(category) =>
                      updateItem(row.id, { category })
                    }
                  >
                    {row.category}
                  </TableCell>
                  <TableCell
                    dataLabel="Planned"
                    align="right"
                    numeric
                    editable
                    editTrigger="button"
                    navCol={1}
                    editValue={row.planned}
                    onEditCommit={(planned) =>
                      updateItem(row.id, { planned })
                    }
                  >
                    {row.planned}
                  </TableCell>
                  <TableCell
                    dataLabel="Actual"
                    align="right"
                    numeric
                    editable
                    editTrigger="button"
                    navCol={2}
                    editValue={row.actual}
                    onEditCommit={(actual) => updateItem(row.id, { actual })}
                  >
                    {row.actual}
                  </TableCell>
                </TableRow>
              ))}
            </TableSortableBody>
          </TableElement>
        </TableScroll>
      </Table>
    );
  },
};

export const StickyHeaderTall: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <Table stickyHeader stickyHeaderOffset="0">
      <TableToolbar title="Scroll me" description="Header stays pinned inside the scroll region." />
      <TableScroll style={{ maxHeight: "14rem" }}>
        <TableElement>
          <TableHeader>
            <TableRow>
              <TableCell header>#</TableCell>
              <TableCell header>Label</TableCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            {Array.from({ length: 24 }, (_, i) => (
              <TableRow key={i}>
                <TableCell>{i + 1}</TableCell>
                <TableCell>Row {i + 1}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </TableElement>
      </TableScroll>
    </Table>
  ),
};
