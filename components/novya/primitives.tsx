"use client";
import Link from "next/link";
import { createContext, useContext, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { ArrowUpRight, ChevronRight, RefreshCw, Search, AlertCircle } from "lucide-react";
import { display, recordValue, RecordData } from "@/lib/novya";
export function Panel({ title, subtitle, action, children, className = "" }: {
    title?: string;
    subtitle?: string;
    action?: React.ReactNode;
    children: React.ReactNode;
    className?: string;
}) {
    return <section className={`nv-panel ${className}`}>{(title || action) && <div className="nv-panel-head"><div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>{action}</div>}{children}</section>;
}
export function PageHeading({ title, subtitle, action }: {
    title: string;
    subtitle?: string;
    action?: React.ReactNode;
}) {
    const moved = useTopbarHeading(title, action);
    if (moved) return moved;
    return <div className="nv-page-heading nv-heading-guard"><div><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div><div className="nv-heading-actions">{action}</div></div>;
}
const TOPBAR_QUERY = "(min-width: 1200px)";
function subscribeTopbar(change: () => void) { const media = window.matchMedia(TOPBAR_QUERY); media.addEventListener("change", change); return () => media.removeEventListener("change", change); }
function useTopbarSlot(id: string) { return useSyncExternalStore(subscribeTopbar, () => window.matchMedia(TOPBAR_QUERY).matches ? document.getElementById(id) : null, () => null); }
/** The name of the section the top bar already shows, so a page heading that repeats it is not shown twice. */
export const SectionLabelContext = createContext("");
const normalize = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
/** Page actions shown in the top bar on desktop; on smaller screens they stay as a compact row at the top of the page. */
export function TopbarActions({ children }: { children: React.ReactNode }) {
    const slot = useTopbarSlot("nv-topbar-actions");
    if (slot) return createPortal(children, slot);
    return <div className="nv-page-actions">{children}</div>;
}
/**
 * Desktop: moves a page heading into the top bar. Its actions go to the right of the bar and its title becomes the last
 * breadcrumb (unless it just repeats the section name). Returns null when the heading should render in the page instead.
 */
export function useTopbarHeading(title: string, action?: React.ReactNode): React.ReactNode | null {
    const actionSlot = useTopbarSlot("nv-topbar-actions");
    const crumbSlot = useTopbarSlot("nv-crumb-slot");
    const section = useContext(SectionLabelContext);
    if (!actionSlot) return null;
    return <>{crumbSlot && title && ![section, section.split("\u00b7").pop() ?? ""].some(label => normalize(label) === normalize(title)) && createPortal(<><ChevronRight size={13}/><span className="nv-crumb-title" title={title}>{title}</span></>, crumbSlot)}{action ? createPortal(action, actionSlot) : null}</>;
}
export function Badge({ children }: {
    children: React.ReactNode;
}) { const text = String(children ?? ""); return <span className={`nv-badge ${/\b(active|approved|completed|healthy|operational|connected|paid|done)\b/i.test(text) ? "nv-green" : /pending|review|trial|progress|warning/i.test(text) ? "nv-amber" : /failed|error|critical|suspended|rejected|blocked/i.test(text) ? "nv-red" : ""}`}>{children}</span>; }
export function Metric({ label, value, note, icon, trend }: {
    label: string;
    value: React.ReactNode;
    note?: string;
    icon?: React.ReactNode;
    trend?: number[];
}) { const max = Math.max(...(trend ?? [1]), 1); return <Panel className="nv-metric"><div className="nv-metric-label">{label}{icon}</div><div className="nv-metric-value">{value}{trend && <svg viewBox="0 0 100 35" aria-label={`${label} trend`}><polyline points={trend.map((v, i) => `${i * 100 / Math.max(trend.length - 1, 1)},${32 - v / max * 28}`).join(" ")} fill="none" stroke="currentColor" strokeWidth="2"/></svg>}</div>{note && <p>{note}</p>}</Panel>; }
export function Empty({ title = "No records yet", description = "Records will appear here when they are available." }: {
    title?: string;
    description?: string;
}) { return <div className="nv-empty"><div className="nv-empty-mark">◇</div><strong>{title}</strong><p>{description}</p></div>; }
export function QueryState({ loading, error, retry }: {
    loading: boolean;
    error?: string;
    retry?: () => void;
}) { if (loading)
    return <div className="nv-loading" role="status"><RefreshCw className="animate-spin" size={18}/> Loading current data…</div>; if (error)
    return <div className="nv-error" role="alert"><AlertCircle size={20}/><div><strong>Unable to load this page</strong><p>{error}</p>{retry && <button className="nv-button" onClick={retry}>Try again</button>}</div></div>; return null; }
export function SearchField({ value, onChange, placeholder = "Search…" }: {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
}) { return <label className="nv-search"><Search size={15}/><input aria-label={placeholder} placeholder={placeholder} value={value} onChange={e => onChange(e.target.value)}/></label>; }
export function DataTable({ rows, columns, href }: {
    rows: RecordData[];
    columns: {
        key: string;
        label: string;
    }[];
    href?: (row: RecordData) => string;
}) { return <div className="nv-table-wrap"><table className="nv-table"><thead><tr>{columns.map(c => <th key={c.key}>{c.label}</th>)}{href && <th><span className="sr-only">Open record</span></th>}</tr></thead><tbody>{rows.map((row, i) => <tr key={String(row._id ?? i)}>{columns.map((c, j) => <td key={c.key}>{/status|priority|state|severity/.test(c.key) ? <Badge>{display(recordValue(row,c.key))}</Badge> : j === 0 && href ? <Link className="nv-record-link" href={href(row)}>{display(recordValue(row,c.key))}</Link> : display(recordValue(row,c.key))}</td>)}{href && <td><Link aria-label="Open record" href={href(row)}><ArrowUpRight size={15}/></Link></td>}</tr>)}</tbody></table>{rows.length === 0 && <Empty />}</div>; }
