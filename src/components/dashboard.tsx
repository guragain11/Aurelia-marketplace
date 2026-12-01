'use client';
import { useEffect, useState } from 'react';
import clsx from 'clsx';

export type Module = { id: string; label: string; render?: () => React.ReactNode };

export function Dashboard({ title, who, modules, actions }: { title: string; who: string; modules: Module[]; actions?: React.ReactNode }) {
  const [id, setId] = useState(modules[0].id);
  const cur = modules.find((m) => m.id === id)!;
  return (
    <div className="min-h-[70vh] bg-ivory">
      <div className="wrap py-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div><p className="eyebrow">{who}</p><h1 className="mt-1 text-4xl">{title}</h1></div>
          {actions}
        </div>
        <div className="mt-8 grid gap-6 lg:grid-cols-[230px_1fr]">
          <nav className="flex gap-1 overflow-x-auto bg-white p-2 lg:flex-col lg:overflow-visible" aria-label={`${title} modules`}>
            {modules.map((m) => (
              <button key={m.id} onClick={() => setId(m.id)} aria-current={id === m.id}
                className={clsx('flex items-center justify-between gap-3 whitespace-nowrap px-3 py-2 text-left text-[13px] transition-colors', id === m.id ? 'bg-ink text-white' : 'hover:bg-bone')}>
                {m.label}{!m.render && <span className="text-[9px] uppercase tracking-[0.14em] opacity-60">soon</span>}
              </button>
            ))}
          </nav>
          <section className="min-w-0 bg-white p-5 sm:p-7" aria-label={cur.label}>
            <h2 className="mb-5 text-2xl">{cur.label}</h2>
            {cur.render ? cur.render() : <p className="py-10 text-center text-muted">This module is not built yet.</p>}
          </section>
        </div>
      </div>
    </div>
  );
}

export function Stat({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="border border-ink/10 p-4">
      <p className="eyebrow">{label}</p>
      <p className="mt-2 font-serif text-3xl">{value}</p>
      {note && <p className="mt-1 text-[11px] text-muted">{note}</p>}
    </div>
  );
}

export function Table({ head, rows }: { head: string[]; rows: React.ReactNode[][] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[520px] text-left text-[13px]">
        <thead><tr className="border-b border-ink/15">{head.map((h) => <th key={h} className="py-2 pr-4 text-[10.5px] font-medium uppercase tracking-[0.14em] text-muted">{h}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i} className="border-b border-ink/10">{r.map((c, j) => <td key={j} className="py-2.5 pr-4">{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

export function usePersisted<T>(key: string, initial: T) {
  const [v, setV] = useState<T>(initial);
  const [ok, setOk] = useState(false);
  useEffect(() => { try { const r = localStorage.getItem(key); if (r) setV(JSON.parse(r)); } catch {} setOk(true); }, [key]);
  useEffect(() => { if (ok) localStorage.setItem(key, JSON.stringify(v)); }, [key, v, ok]);
  return [v, setV] as const;
}
