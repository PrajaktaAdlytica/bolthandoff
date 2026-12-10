import type { ReactNode } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight, Check, Crosshair, FileStack, Layers3, Link2, ScanLine } from "lucide-react";
import Link from "next/link";
import { site } from "@/lib/content";

const scenes = {
  products: { image: "closing", mobile: "closing-mobile", reference: "S07 / FASTENING REVIEW", caption: "From controller export to reviewed record" },
  intake: { image: "controllers", reference: "S07 / CONTROLLER EXPORTS", caption: "Controller B · station offset +42 seconds" },
  sequence: { image: "inspection-gap", reference: "S07 / JOINT IDENTITIES", caption: "BH-104 · linked position 04 · open position 05" },
  rework: { image: "station", mobile: "station-mobile", reference: "BH-104 / REVIEW RECORD", caption: "Reviewed association and remaining gap" },
  drift: { image: "mapping", reference: "S07 + S12 / STATION MAPS", caption: "Compare earlier and recovery versions" },
  platform: { image: "station", mobile: "station-mobile", reference: "S07 / CHANGEOVER REVIEW", caption: "Source evidence follows each handoff" },
  pilot: { image: "fixture", mobile: "fixture-mobile", reference: "INTERRUPTED SEQUENCE", caption: "Retrospective comparison on the same records" },
  pricing: { image: "bore", mobile: "bore-mobile", reference: "COMMERCIAL SCOPE", caption: "Agree the data and comparison before setting the fee" },
  access: { image: "closing", mobile: "closing-mobile", reference: "BOLTHANDOFF / WORKSPACE", caption: "Public demo workspace" },
  guided: { image: "mapping", reference: "BH-104 / GUIDED REVIEW", caption: "A guided walkthrough from source to decision" },
} as const;

export type RouteScene = keyof typeof scenes;

function SceneEvidence({ scene }: { scene: RouteScene }) {
  switch (scene) {
    case "intake":
      return <div className="shot-intake">
        <div className="shot-slip" data-shot-card><FileStack size={17} /><div><small>Controller A · Export v1.2</small><strong>08:14:17</strong></div></div>
        <div className="shot-slip" data-shot-card><FileStack size={17} /><div><small>Controller B · Export v1.1</small><strong>08:14:02</strong></div></div>
        <div className="shot-offset" data-shot-card><span>+42 sec</span><ArrowRight size={16} /><b>08:14:44</b></div>
      </div>;
    case "sequence":
      return <div className="shot-joint-summary" data-shot-card><div><span>E04 + E05</span><ArrowRight size={15} /><b>04 linked</b></div><div><Crosshair size={16} /><b>05 open</b></div></div>;
    case "rework":
      return <div className="shot-review" data-shot-card>
        <span className="shot-paper-label"><FileStack size={18} /> Reviewer record <span>BH-104</span></span>
        <p><Check size={20} /> Association accepted</p>
        <dl><div><dt>Position 04</dt><dd>E04 + E05</dd></div><div><dt>Position 05</dt><dd>Open</dd></div></dl>
        <span className="shot-paper-label">Source versions attached</span>
      </div>;
    case "drift":
      return <div className="shot-maps">
        <div data-shot-card><Layers3 size={19} /><strong>S07</strong><span>v2.3 <ArrowRight size={15} /> v2.4</span></div>
        <div data-shot-card><Layers3 size={19} /><strong>S12</strong><span>v1.8 <ArrowRight size={15} /> <b>Missing</b></span></div>
      </div>;
    case "products":
    case "platform":
    case "guided":
      return <ol className="shot-process">
        <li data-shot-card><FileStack size={18} /><span>Load</span></li>
        <li data-shot-card><Link2 size={18} /><span>Compare</span></li>
        <li data-shot-card><ScanLine size={18} /><span>Record</span></li>
        <li data-shot-card><Layers3 size={18} /><span>Track</span></li>
      </ol>;
    case "pilot":
      return <div className="shot-count" data-shot-card><strong>30</strong><span>Closed cases<br />Same baseline</span></div>;
    case "pricing":
      return <div className="shot-commercial" data-shot-card><span>Paid pilot</span><ArrowRight size={20} /><span>Annual platform</span></div>;
    case "access":
      return null;
  }
}

export function SceneStage({ scene }: { scene: RouteScene }) {
  const entry = scenes[scene];
  const model = scene === "sequence";
  return <figure className={`route-stage stage-${scene}`} data-route-stage={scene}>
    <div className="route-camera" aria-hidden="true">
      <picture>
        {"mobile" in entry && <source media="(max-width: 640px)" srcSet={`/art/${entry.mobile}.jpg`} />}
        <img src={`/art/${entry.image}.${model ? "webp" : "jpg"}`} width={model ? 862 : 1536} height={model ? 519 : 1024} alt="" decoding="async" />
      </picture>
    </div>
    <div className="route-stage-grid" aria-hidden="true" />
    <div className="route-stage-light" aria-hidden="true" />
    <div className="route-stage-reference mono" aria-hidden="true"><Crosshair size={14} /> {entry.reference}</div>
    <div className="route-evidence" aria-hidden="true"><SceneEvidence scene={scene} /></div>
    <figcaption className="route-stage-caption"><span>{entry.caption}</span><span className="mono">{scene === "pricing" ? "Scope to be agreed" : site.dataLabel}</span></figcaption>
  </figure>;
}

export function RouteOpening({ scene, label, title, text, children, actions, dark = false }: {
  scene: RouteScene; label: string; title: string; text: string; children?: ReactNode; actions?: ReactNode; dark?: boolean;
}) {
  return <section className={`route-opening opening-${scene}${dark ? " dark" : ""}`}>
    <div className="wrap route-opening-grid">
      <div className="route-opening-copy">
        <p className="eyebrow" data-route-entry><i aria-hidden />{label}</p>
        <h1 data-route-entry>{title}</h1>
        <p className="lead" data-route-entry>{text}</p>
        {actions && <div className="actions" data-route-entry>{actions}</div>}
        {children}
      </div>
      <SceneStage scene={scene} />
    </div>
  </section>;
}

export function RouteJump({ to, children }: { to: string; children: ReactNode }) {
  return <a href={`#${to}`} className="text-link route-jump">{children} <ArrowDown size={17} aria-hidden /></a>;
}

export function RouteSectionLinks({ links }: { links: readonly { href: string; label: string; description: string }[] }) {
  return <div className="route-section-links">
    {links.map(link => <Link href={link.href} key={link.href} data-route-item>
      <div><h3>{link.label}</h3><p>{link.description}</p></div><ArrowUpRight size={21} aria-hidden />
    </Link>)}
  </div>;
}
