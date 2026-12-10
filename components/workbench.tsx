"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { FormEvent } from "react";
import { ArrowDownToLine, ArrowRight, Check, CircleHelp, FileText, History, ListFilter, Route } from "lucide-react";
import { caseRecords, describeDecision, events } from "@/lib/cases";
import type { CaseId, Decision, DecisionAction } from "@/lib/cases";
import { site } from "@/lib/content";
import { track } from "@/lib/analytics";
import { BrandMark } from "@/components/branding";
import { ButtonLink } from "@/components/site";

type View = "overview" | "sources" | "history";
type HistoryStore = Record<CaseId, Decision[]>;
const storeKey = "bolthandoff-demo-v1";
const emptyHistory: HistoryStore = { "BH-104": [], "BH-118": [] };
const caseIds: CaseId[] = ["BH-104", "BH-118"];
const views = [{ id: "overview", name: "Overview", icon: Route }, { id: "sources", name: "Sources", icon: FileText }, { id: "history", name: "History", icon: History }] as const;

function restoreHistory(): HistoryStore {
  try {
    const saved = JSON.parse(sessionStorage.getItem(storeKey) ?? "null");
    if (Array.isArray(saved?.["BH-104"]) && Array.isArray(saved?.["BH-118"])) return saved;
  } catch { /* The in-memory store remains available. */ }
  return emptyHistory;
}

function storeHistory(history: HistoryStore) {
  try { sessionStorage.setItem(storeKey, JSON.stringify(history)); } catch { /* In-memory history still works. */ }
}

export function Workbench({ preview = false }: { preview?: boolean }) {
  const reasonId = useId();
  const [caseId, setCaseId] = useState<CaseId>("BH-104");
  const [view, setView] = useState<View>("overview");
  const [eventId, setEventId] = useState("E04");
  const [history, setHistory] = useState<HistoryStore>(emptyHistory);
  const [editing, setEditing] = useState(false);
  const [action, setAction] = useState<DecisionAction>("Accept proposed association");
  const [reason, setReason] = useState("");
  const [announcement, setAnnouncement] = useState("");
  const [pendingReset, setPendingReset] = useState(false);
  const dialogRef = useRef<HTMLFormElement>(null);
  const actionRef = useRef<HTMLButtonElement>(null);
  const historyRef = useRef<HTMLOListElement>(null);
  const commits = useRef(false);
  const exports = useRef<Record<string, string>>({});
  const selected = caseRecords[caseId];
  const hasLink = caseId === "BH-104";
  const current = history[caseId];
  const latest = current.at(-1);
  const selectedEvent = events.find(row => row.id === eventId) ?? events[3];
  const surface = preview ? "home" : "demo";
  const canExport = hasLink && latest?.action === "Accept proposed association";

  useEffect(() => {
    setHistory(restoreHistory());
    if (preview) return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("case") === "BH-118") { setCaseId("BH-118"); setEventId("E14"); }
    const initialView = params.get("view");
    if (initialView === "sources" || initialView === "history") setView(initialView);
    track("demo_opened", "demo");
  }, [preview]);

  useEffect(() => {
    if (editing) dialogRef.current?.querySelector<HTMLSelectElement | HTMLTextAreaElement>("select, textarea")?.focus();
  }, [editing]);

  function chooseCase(id: CaseId) {
    setCaseId(id);
    setEventId(id === "BH-104" ? "E04" : "E14");
    setEditing(false);
    setPendingReset(false);
    setView("overview");
    setAnnouncement("");
  }

  function chooseView(next: View) {
    setView(next);
    if (next === "sources") track("demo_source_opened", surface);
  }

  function startDecision() {
    commits.current = false;
    setAction(hasLink ? "Accept proposed association" : "Keep unresolved");
    setReason(selected.reason);
    setEditing(true);
  }

  function saveDecision(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!reason.trim() || commits.current) return;
    commits.current = true;
    const record: Decision = {
      id: crypto.randomUUID(), time: new Date().toISOString(), action, reason: reason.trim(), reviewer: selected.reviewer,
    };
    const next = { ...history, [caseId]: [...current, record] };
    setHistory(next);
    storeHistory(next);
    setEditing(false);
    setView("history");
    setAnnouncement(`Decision saved in this session. ${describeDecision(action)}.`);
    requestAnimationFrame(() => {
      historyRef.current?.focus({ preventScroll: true });
      historyRef.current?.scrollIntoView({ block: "center", behavior: "instant" });
    });
    track("demo_decision_recorded", surface);
  }

  function download() {
    if (!canExport || !latest) return;
    const storageKey = `${storeKey}:export:${latest.id}`;
    let exportedAt = exports.current[latest.id];
    try { exportedAt ||= sessionStorage.getItem(storageKey) ?? ""; } catch {}
    exportedAt ||= new Date().toISOString();
    exports.current[latest.id] = exportedAt;
    try { sessionStorage.setItem(storageKey, exportedAt); } catch {}
    const record = {
      dataLabel: site.dataLabel, simulated: true, schemaVersion: 1,
      caseId, station: selected.station, assembly: selected.serial, date: selected.date, restart: selected.restart,
      expectedPositions: ["01","02","03","04","05","06"], observedEvents: events,
      sources: selected.sources, finding: { eventIds: ["E04","E05"], joint: "04", status: "reviewed", disposition: latest.action },
      openItems: [{ position: "05", status: "open", reason: selected.gap }],
      reviewer: selected.reviewer, decisionHistory: current, reviewedAt: latest.time, exportedAt,
    };
    const url = URL.createObjectURL(new Blob([JSON.stringify(record, null, 2)], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `BoltHandoff-DEMO-${caseId}-review-v${current.length}.json`;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setAnnouncement("Download started. The reviewed record still shows position 05 as open.");
    track("demo_export_started", surface);
  }

  function resetDemo() {
    storeHistory(emptyHistory);
    try {
      for (const key of Object.keys(sessionStorage)) if (key.startsWith(`${storeKey}:export:`)) sessionStorage.removeItem(key);
    } catch {}
    exports.current = {};
    setHistory(emptyHistory);
    chooseCase("BH-104");
    setAnnouncement("Demo reset.");
  }

  return <div className={`workbench ${preview ? "workbench-preview" : ""}`}>
    <div className="wb-top"><span><BrandMark tone="dark" size={23} /> Interrupted Sequence</span><span className="badge badge-light">{site.dataLabel}</span></div>
    <div className="wb-grid">
      <aside className="wb-queue" aria-label="Case queue">
        <p className="mono"><ListFilter size={15} aria-hidden /> Case queue</p>
        {caseIds.map(id => <button key={id} aria-pressed={id === caseId} onClick={() => chooseCase(id)}><span className="mono">{id} · {caseRecords[id].station}</span><strong>{caseRecords[id].name}</strong><small>{describeDecision(history[id].at(-1)?.action)}</small></button>)}
      </aside>
      <div className="wb-main">
        <div className="wb-title"><div><p className="mono">{selected.id} · {selected.station} · {selected.date}</p><h3>{selected.name}</h3></div><span className={`status ${latest?.action === "Accept proposed association" ? "ok" : ""}`}>{describeDecision(latest?.action)}</span></div>
        <div className="wb-tabs" role="group" aria-label="Case view">
          {views.map(({id,name,icon: Icon}) => <button type="button" key={id} aria-pressed={id === view} onClick={() => chooseView(id)}><Icon size={15} aria-hidden />{name}</button>)}
        </div>
        <div className="wb-content">
          {view === "overview" && <>
            <p className="wb-finding">{selected.finding}</p>
            {hasLink && <div className="wb-positions" aria-label="Expected joints">{["01","02","03","04","05","06"].map(position => <span key={position} className={position === "05" ? "open" : position === "04" ? "mapped" : ""}>{position}<small>{position === "05" ? "Open" : position === "04" ? "2 links" : "Linked"}</small></span>)}</div>}
            <div className="wb-gap"><CircleHelp size={17} aria-hidden /><span>{selected.gap}</span></div>
            <button className="plain-button" onClick={() => chooseView("sources")}>Inspect source evidence <ArrowRight size={16} aria-hidden /></button>
          </>}
          {view === "sources" && <>
            {hasLink ? <div className="event-list" aria-label="Tightening events">
              <div className="event-key"><span>Event / Tool</span><span>Aligned time</span><span>Position</span></div>
              {events.map(row => <button className="event-row" aria-pressed={eventId === row.id} onClick={() => setEventId(row.id)} key={row.id}><span><b>{row.id}</b> / {row.tool}</span><time>{row.time}</time><span>{row.joint} · OK</span></button>)}
            </div> : <><p className="wb-finding">E14 · D-02 · Partial serial 51</p><div className="wb-gap"><CircleHelp size={17} aria-hidden />Expected post-restart station map is missing.</div></>}
            <details className="versions"><summary>All source versions</summary><ul>{selected.sources.map(item => <li key={item}>{item}</li>)}</ul></details>
          </>}
          {view === "history" && <>
            {!current.length && <p>No reviewer decisions yet. Select the action below to record one.</p>}
            <ol className="history-list" ref={historyRef} tabIndex={-1} aria-label="Decision history">{[...current].reverse().map(record => <li key={record.id}><strong>{record.action}</strong><time dateTime={record.time}>{new Date(record.time).toLocaleString()}</time><p>{record.reason}</p><span>{record.reviewer} · Simulated reviewer</span></li>)}</ol>
          </>}
        </div>
      </div>
      <aside className="wb-source" aria-label="Source evidence">
        <p className="mono"><FileText size={15} aria-hidden /> Source evidence</p>
        {hasLink ? <div className="source-card"><span className="mono">{selectedEvent.id} · Controller {selectedEvent.controller} / {selectedEvent.tool}</span><strong>{selectedEvent.target} → Position {selectedEvent.joint}</strong><dl><div><dt>Raw time</dt><dd>{selectedEvent.raw}</dd></div><div><dt>Aligned</dt><dd>{selectedEvent.time}</dd></div><div><dt>Source export</dt><dd>{selectedEvent.controller === "A" ? "v1.2" : "v1.1"}</dd></div><div><dt>Fixture map</dt><dd>{selectedEvent.controller === "A" ? "v2.3" : "v2.4"}</dd></div></dl></div> : <div className="source-card"><span className="mono">E14 · Controller D</span><strong>02 or 03</strong><p>Post-restart map missing</p></div>}
        {view === "sources" && hasLink && <figure className="source-trace">
          <figcaption><b>{selectedEvent.id} event shape</b><span>Simulated normalized trace</span></figcaption>
          <svg viewBox="0 0 240 64" role="img" aria-label={`Simulated ${selectedEvent.id} trace rises through the rundown then settles near completion. Shape supports inspection and does not establish identity on its own.`}>
            <path className="trace-grid" d="M0 16H240M0 32H240M0 48H240M60 0V64M120 0V64M180 0V64" />
            <polyline className="trace-mark" points={selectedEvent.controller === "A" ? "0,57 20,55 38,48 56,49 76,39 94,31 112,32 134,18 150,20 170,13 190,15 212,12 240,15" : "0,57 21,53 37,51 58,45 77,38 94,35 113,29 134,21 150,20 170,12 191,16 213,13 240,16"} />
          </svg>
        </figure>}
        <p className="source-explain">{selected.evidence}</p>
        <p className="wb-reviewer"><strong>{selected.reviewer}</strong><br />Assigned reviewer · simulated</p>
      </aside>
    </div>
    <div className="wb-bottom">
      {preview ? <><span>The example preserves the source, finding and open item.</span><ButtonLink href="/demo/" variant="dark">Open full workbench</ButtonLink></> : <>
        <div className="actions"><button className="button button-dark" ref={actionRef} onClick={startDecision}>{hasLink ? "Mark as reviewed" : "Keep unresolved"}<Check size={16} aria-hidden /></button><button className="button button-outline" disabled={!canExport} onClick={download}>Export reviewed record <ArrowDownToLine size={16} aria-hidden /></button></div>
        <div className="wb-utilities"><span>{canExport ? "Ready to export" : hasLink ? "Available after review" : "Reviewed export unavailable"}</span><button className="plain-button" onClick={() => setPendingReset(!pendingReset)}>Reset demo</button></div>
      </>}
    </div>
    {pendingReset && <div className="wb-feedback"><span>Clear decisions from this demo session?</span><button className="plain-button" onClick={resetDemo}>Confirm reset</button><button className="plain-button" onClick={() => setPendingReset(false)}>Cancel</button></div>}
    {editing && <form ref={dialogRef} className="decision-form" onSubmit={saveDecision}>
      <h4>Record reviewer decision</h4>
      {hasLink && <label>Decision<select value={action} onChange={e => setAction(e.currentTarget.value as DecisionAction)}><option>Accept proposed association</option><option>Dispute proposed association</option><option>Keep unresolved</option></select></label>}
      <div className="decision-reason"><label htmlFor={reasonId}>Reason</label><textarea id={reasonId} required maxLength={420} value={reason} onChange={e => setReason(e.currentTarget.value)} /></div>
      <p>Keep the completion-record gap with the case. Site quality staff retain rework and release responsibility.</p>
      <div className="actions"><button className="button button-dark" disabled={!reason.trim()}>Save decision <Check size={16} aria-hidden /></button><button type="button" className="button button-outline" onClick={() => { setEditing(false); requestAnimationFrame(() => actionRef.current?.focus()); }}>Cancel</button></div>
    </form>}
    <div className={announcement ? "wb-announcement" : "visually-hidden"} role="status">{announcement}</div>
  </div>;
}
