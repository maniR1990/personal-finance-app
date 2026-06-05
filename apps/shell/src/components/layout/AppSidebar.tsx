"use client";

import { Icon } from "@personalfinance/platform";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { cn } from "../../lib/cn";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: "house" as const },
  { href: "/goals", label: "Goals", icon: "target" as const },
  { href: "/analytics", label: "Analytics", icon: "chartLine" as const },
  { href: "/reports", label: "Reports", icon: "calendarBlank" as const },
  { href: "/settings", label: "Settings", icon: "gear" as const },
  { href: "/help", label: "Help", icon: "info" as const },
];

export function AppSidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={cn(
        "pf-app-shell__sidebar",
        collapsed && "pf-app-shell__sidebar--collapsed",
      )}
      aria-label="Main navigation"
    >
      <div className="pf-sidebar__inner">
        {/* Brand mark + collapse toggle */}
        <div className="pf-sidebar__brand">
          <span className="pf-sidebar__brand-icon" aria-hidden>
            <Icon name="wallet" size="md" weight="duotone" />
          </span>
          {!collapsed && (
            <span className="pf-sidebar__brand-name">PersonalFi</span>
          )}
          <button
            type="button"
            className="pf-sidebar__collapse-btn"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            <Icon
              name={collapsed ? "caretRight" : "caretLeft"}
              size="sm"
              weight="bold"
            />
          </button>
        </div>

        {/* Nav items */}
        <nav className="pf-sidebar__nav" aria-label="Main">
          <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
            {NAV.map((item) => {
              const active =
                pathname === item.href || pathname?.startsWith(`${item.href}/`);
              return (
                <li key={item.href} style={{ marginBottom: "0.25rem" }}>
                  <Link
                    href={item.href}
                    className={cn(
                      "pf-sidebar__nav-link",
                      active && "pf-sidebar__nav-link--active",
                      collapsed && "pf-sidebar__nav-link--icon-only",
                    )}
                    aria-current={active ? "page" : undefined}
                    title={collapsed ? item.label : undefined}
                  >
                    <Icon
                      name={item.icon}
                      size="md"
                      weight={active ? "duotone" : "regular"}
                      aria-hidden
                    />
                    {!collapsed && (
                      <span className="pf-sidebar__nav-label">{item.label}</span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

      </div>
    </aside>
  );
}
