"use client";

import { useState } from "react";
import { ChevronRight } from "lucide-react";
import { HELP_TABS, type HelpTabData } from "./helpContent";

// ── Sub-components ─────────────────────────────────────────────────────────────

type NavItemProps = {
  tab: HelpTabData;
  isActive: boolean;
  onSelect: (id: string) => void;
};

function NavItem({ tab, isActive, onSelect }: NavItemProps) {
  const { Icon } = tab;
  return (
    <button
      type="button"
      className={`pf-help__nav-item${isActive ? " pf-help__nav-item--active" : ""}`}
      onClick={() => onSelect(tab.id)}
      aria-current={isActive ? "page" : undefined}
    >
      <span className="pf-help__nav-phase">{tab.phase}</span>
      <span className="pf-help__nav-icon-wrap">
        <Icon size={15} strokeWidth={2} />
      </span>
      <span className="pf-help__nav-label">{tab.label}</span>
      {isActive && (
        <span className="pf-help__nav-chevron">
          <ChevronRight size={13} />
        </span>
      )}
    </button>
  );
}

type TabNavProps = {
  tabs: HelpTabData[];
  activeId: string;
  onSelect: (id: string) => void;
};

function TabNav({ tabs, activeId, onSelect }: TabNavProps) {
  return (
    <nav className="pf-help__nav" aria-label="Help topics">
      {tabs.map((tab) => (
        <NavItem key={tab.id} tab={tab} isActive={tab.id === activeId} onSelect={onSelect} />
      ))}
    </nav>
  );
}

function StepCard({ step }: { step: HelpTabData["steps"][0] }) {
  return (
    <div className="pf-help__step">
      <div className="pf-help__step-num" aria-hidden="true">
        {step.number}
      </div>
      <div className="pf-help__step-body">
        <div className="pf-help__step-title">
          {step.title}
          {step.term && <span className="pf-help__term-chip">{step.term}</span>}
        </div>
        <p className="pf-help__step-desc">{step.body}</p>
      </div>
    </div>
  );
}

function KeyTermsGrid({ terms }: { terms: HelpTabData["keyTerms"] }) {
  if (terms.length === 0) return null;
  return (
    <div className="pf-help__glossary">
      <div className="pf-help__glossary-heading">Key Terms</div>
      <div className="pf-help__glossary-grid">
        {terms.map((t) => (
          <div key={t.term} className="pf-help__glossary-card">
            <span className="pf-help__glossary-term">{t.term}</span>
            <span className="pf-help__glossary-def">{t.definition}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function TabPanel({ tab }: { tab: HelpTabData }) {
  const { Icon } = tab;
  return (
    <div className="pf-help__panel" role="tabpanel" aria-label={tab.label}>
      <header className="pf-help__panel-header">
        <div className="pf-help__panel-icon" aria-hidden="true">
          <Icon size={22} strokeWidth={1.75} />
        </div>
        <div>
          <div className="pf-help__panel-phase">{tab.phase}</div>
          <h2 className="pf-help__panel-title">{tab.label}</h2>
          <p className="pf-help__panel-tagline">{tab.tagline}</p>
        </div>
      </header>

      <div className="pf-help__steps">
        {tab.steps.map((step) => (
          <StepCard key={step.number} step={step} />
        ))}
      </div>

      <KeyTermsGrid terms={tab.keyTerms} />
    </div>
  );
}

// ── Main export ────────────────────────────────────────────────────────────────

export function HelpSection() {
  const [activeId, setActiveId] = useState<string>(HELP_TABS[0].id);
  const activeTab = HELP_TABS.find((t) => t.id === activeId) ?? HELP_TABS[0];

  return (
    <section className="pf-help">
      <div className="pf-help__header">
        <h1 className="pf-help__title">Help &amp; App Walkthrough</h1>
        <p className="pf-help__subtitle">
          Your complete guide to the wealth allocation system — from income routing to execution.
        </p>
      </div>
      <div className="pf-help__body">
        <TabNav tabs={HELP_TABS} activeId={activeId} onSelect={setActiveId} />
        <TabPanel tab={activeTab} />
      </div>
    </section>
  );
}
