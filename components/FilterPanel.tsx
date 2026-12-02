"use client";

import { useState, type ReactNode } from "react";

/** スマホでは絞り込み条件を開閉式にする（PCでは常に表示。CSS側で切り替え） */
export function FilterPanel({ title, children, defaultOpen = false }: { title: string; children: ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <aside className="filter-panel" data-open={open}>
      <button type="button" className="filter-toggle" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        {title}
        <span aria-hidden="true">{open ? "▲" : "▼"}</span>
      </button>
      {/* JavaScript が動かない環境では、スマホでも絞り込み条件を最初から開いておく */}
      <noscript>
        <style>{".filter-panel .filter-body{display:block!important}.filter-toggle{display:none!important}"}</style>
      </noscript>
      <div className="filter-body">{children}</div>
    </aside>
  );
}
