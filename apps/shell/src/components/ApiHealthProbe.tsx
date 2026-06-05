"use client";

import { useEffect, useState } from "react";

type HealthPayload = {
  status: string;
  service: string;
  at: string;
  database: "connected" | "unreachable";
};

/**
 * Fetches Nest `GET /api/health` via the shell dev rewrite (see `next.config.mjs`).
 */
export function ApiHealthProbe() {
  const [state, setState] = useState<"idle" | "loading" | "ok" | "err">("idle");
  const [payload, setPayload] = useState<HealthPayload | null>(null);

  useEffect(() => {
    let cancelled = false;
    setState("loading");
    fetch("/api/health")
      .then(async (r) => {
        if (!r.ok) {
          throw new Error(`HTTP ${r.status}`);
        }
        return r.json() as Promise<HealthPayload>;
      })
      .then((data) => {
        if (!cancelled) {
          setPayload(data);
          setState("ok");
        }
      })
      .catch(() => {
        if (!cancelled) {
          setPayload(null);
          setState("err");
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (state === "loading" || state === "idle") {
    return <p className="pf-text-muted pf-status">API health: checking…</p>;
  }

  if (state === "err") {
    return (
      <p className="pf-text-error pf-status">
        API health: unreachable. Run <code>pnpm dev:api</code> alongside{" "}
        <code>pnpm dev</code> (dev proxy expects port 3333).
      </p>
    );
  }

  return (
    <p className="pf-text-muted pf-status">
      API health: <strong className="pf-text-success">OK</strong> —{" "}
      <code>{payload?.service}</code> at <time dateTime={payload?.at}>{payload?.at}</time>
      {payload?.database === "connected" ? (
        <>
          {" "}
          · MongoDB <strong className="pf-text-success">connected</strong>
        </>
      ) : (
        <>
          {" "}
          · MongoDB <strong className="pf-text-error">unreachable</strong> (run{" "}
          <code>pnpm docker:db</code> and check <code>DATABASE_URL</code>)
        </>
      )}
    </p>
  );
}
