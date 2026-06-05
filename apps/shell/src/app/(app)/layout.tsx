import type { ReactNode } from "react";
import { AppProviders } from "../../providers/AppProviders";
import { AppShell } from "../../components/layout/AppShell";
import { ErrorBoundary } from "../../components/layout/ErrorBoundary";
import "../../styles/bento.css";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <AppProviders>
      <ErrorBoundary>
        <AppShell>{children}</AppShell>
      </ErrorBoundary>
    </AppProviders>
  );
}
