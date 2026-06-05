"use client";

import { useCommandPaletteShortcut } from "@personalfinance/platform";
import { useState } from "react";
import { AppCommandPalette } from "../AppCommandPalette";
import { AuditPendingBanner } from "../dashboard/AuditPendingBanner";
import { TransactionLogDialog } from "../dashboard/TransactionLogDialog";
import { TransferDialog } from "../dashboard/TransferDialog";
import { CreateGoalDialog } from "../dashboard/CreateGoalDialog";
import { AuditChecklistDialog } from "../dashboard/AuditChecklistDialog";
import { useMonthRollover } from "../../hooks/useMonthRollover";
import { DashboardUiProvider, useDashboardUi } from "../../providers/DashboardUiProvider";
import { AppSidebar } from "./AppSidebar";
import { TopBar } from "./TopBar";

function AppShellInner({ children }: { children: React.ReactNode }) {
  const { open, setOpen } = useCommandPaletteShortcut();
  const { showAuditBanner, dismissAuditBanner } = useMonthRollover();
  const ui = useDashboardUi();
  const [auditOpen, setAuditOpen] = useState(false);

  return (
    <div className="pf-app-shell">
      <AppSidebar />
      <div className="pf-app-shell__main">
        <TopBar
          onOpenCommandPalette={() => setOpen(true)}
          onNewTransaction={() => ui.openQuickAdd("EXPENSE")}
        />
        {showAuditBanner ? (
          <AuditPendingBanner
            onDismiss={dismissAuditBanner}
            onReview={() => setAuditOpen(true)}
          />
        ) : null}
        <div className="pf-app-shell__content">{children}</div>
      </div>
      <AppCommandPalette
        open={open}
        onOpenChange={setOpen}
        onNewTransaction={() => ui.openQuickAdd("EXPENSE")}
        onNewIncome={() => ui.openQuickAdd("INCOME")}
        onTransfer={() => ui.openTransfer("custom")}
        onPayCc={() => ui.openTransfer("pay-cc")}
        onNewGoal={() => ui.openCreateGoal()}
        onReviewAudit={() => setAuditOpen(true)}
      />
      <TransactionLogDialog
        open={ui.quickOpen}
        onOpenChange={ui.setQuickOpen}
        defaultType={ui.quickType}
      />
      <TransferDialog
        open={ui.transferOpen}
        onOpenChange={ui.setTransferOpen}
        preset={ui.transferPreset}
        fundGoal={ui.fundGoalMeta}
      />
      <CreateGoalDialog open={ui.goalOpen} onOpenChange={ui.setGoalOpen} />
      <AuditChecklistDialog open={auditOpen} onOpenChange={setAuditOpen} />
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <DashboardUiProvider>
      <AppShellInner>{children}</AppShellInner>
    </DashboardUiProvider>
  );
}
