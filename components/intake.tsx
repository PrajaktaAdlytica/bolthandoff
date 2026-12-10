"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2, Eye, EyeOff } from "lucide-react";
import { products } from "@/lib/content";
import { track } from "@/lib/analytics";
import { BrandMark } from "@/components/branding";
import { ButtonLink } from "@/components/site";

type Kind = "pilot" | "contact" | "guided-demo";
const records = ["Controller exports", "Station timestamps and offsets", "Tool and station IDs", "Restart or swap logs", "Mapping versions", "Reviewer or ground-truth records", "Unsure"];
const roles = ["Assembly quality head", "Manufacturing quality engineer", "Line integration supervisor", "Assembly tool integrator", "Other"];
const topics = ["Product question", "Tool integration", "Demo feedback", "Workspace access", "Other"];
const submitLabels = { pilot: "Request a paid pilot", contact: "Send an inquiry", "guided-demo": "Request a walkthrough" };

export function Intake({ kind }: { kind: Kind }) {
  const [done, setDone] = useState(false);
  const [topic, setTopic] = useState(topics[0]);
  const [recordError, setRecordError] = useState("");
  const firstInteraction = useRef(false);
  const result = useRef<HTMLDivElement>(null);
  const firstRecord = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (kind !== "contact") return;
    const preset = new URLSearchParams(location.search).get("topic");
    if (preset === "feedback") setTopic("Demo feedback");
    if (preset === "access") setTopic("Workspace access");
  }, [kind]);
  useEffect(() => { if (done) result.current?.focus(); }, [done]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const inputs = new FormData(event.currentTarget);
    if (kind === "pilot" && !inputs.getAll("records").length) {
      setRecordError("Select at least one record type or choose Unsure.");
      firstRecord.current?.focus();
      return;
    }
    track("form_preview_completed", kind);
    setDone(true);
  }

  if (done) return <div className="form-success" ref={result} tabIndex={-1} role="status"><CheckCircle2 size={34} aria-hidden /><h2>Request preview complete.</h2><p>Your submission was simulated. No details were sent.</p><div className="actions"><ButtonLink href="/demo/" variant="dark">Explore the demo</ButtonLink><button className="button button-outline" onClick={() => setDone(false)}>Start again</button></div></div>;

  return <form className="intake" onSubmit={submit} onFocusCapture={() => {
    if (!firstInteraction.current && kind === "pilot") { track("pilot_form_started", kind); firstInteraction.current = true; }
  }}>
    <p className="form-note form-note-branded"><BrandMark /><span>Preview form. Use example details to try the flow. No information is sent.</span></p>
    <div className="input-grid"><label>Full name<input name="name" placeholder="Alex Patel" autoComplete="name" required /></label><label>Work email<input name="email" type="email" placeholder="alex@example.com" autoComplete="email" required /></label></div>
    <div className="input-grid"><label>Organization<input name="organization" placeholder="Company name" autoComplete="organization" required /></label><label>Your role<select name="role" defaultValue="" required><option value="" disabled>Select role</option>{roles.map(role => <option key={role}>{role}</option>)}</select></label></div>
    {kind === "pilot" && <>
      <fieldset aria-describedby={recordError ? "record-error" : undefined}><legend>Available record types</legend><div className="check-grid">{records.map((item,index) => <label className="check" key={item}><input ref={index === 0 ? firstRecord : undefined} type="checkbox" name="records" value={item} onChange={() => setRecordError("")} />{item}</label>)}</div>{recordError && <p className="field-error" id="record-error" role="alert">{recordError}</p>}</fieldset>
      <label>What interrupted the sequence? <span className="muted">(optional)</span><textarea name="interruption" rows={3} maxLength={500} placeholder="Describe the situation in general terms." /></label>
      <label>Current review process <span className="muted">(optional)</span><input name="baseline" /></label>
      <label>Evaluation scope, data owner and reviewer roles <span className="muted">(optional)</span><input name="scope" /></label>
    </>}
    {kind === "guided-demo" && <label>Which product would you like to discuss?<select name="product" defaultValue="" required><option value="" disabled>Select product</option><option>Full platform</option>{products.map(product => <option key={product.slug}>{product.name}</option>)}</select></label>}
    {kind === "contact" && <label>Topic<select name="topic" value={topic} onChange={e => setTopic(e.currentTarget.value)}>{topics.map(value => <option key={value}>{value}</option>)}</select></label>}
    {kind !== "pilot" && <label>{topic === "Demo feedback" ? "What evidence would help you review the case?" : "What would you like to discuss?"}<textarea name="message" rows={4} maxLength={700} required={kind === "contact"} placeholder="Describe the workflow in general terms." /></label>}
    <label className="check consent"><input name="consent" type="checkbox" required /><span>I agree to follow-up about this inquiry. <Link href="/privacy/">Privacy</Link></span></label>
    <button className="button button-dark">{submitLabels[kind]}<ArrowUpRight size={17} aria-hidden /></button>
  </form>;
}

export function SignInPreview() {
  const [visible,setVisible]=useState(false);
  return <div className="intake sign-in-form">
    <p className="form-note">Concept access screen. Explore the public workbench with simulated data.</p>
    <label>Work email<input type="email" value="reviewer@example.com" readOnly /></label>
    <label>Password<span className="password-preview"><input type={visible ? "text" : "password"} value="sample-only" readOnly /><button type="button" aria-label={visible ? "Hide example password" : "Show example password"} onClick={() => setVisible(!visible)}>{visible ? <EyeOff size={17} /> : <Eye size={17} />}</button></span></label>
    <ButtonLink href="/demo/" variant="dark">Open the public demo</ButtonLink>
    <Link className="text-link" href="/contact/?topic=access">Access help <ArrowUpRight size={16} aria-hidden /></Link>
  </div>;
}
