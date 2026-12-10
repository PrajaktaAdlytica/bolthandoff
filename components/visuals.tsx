import { ArrowRight, ArrowUpRight, Check, Circle, Clock3, FileStack, Layers3, Link2, ScanLine, TriangleAlert } from "lucide-react";
import Link from "next/link";
import type { Product } from "@/lib/content";
import { faqs, products, scorecard, site } from "@/lib/content";
import { ButtonLink } from "@/components/site";

const productIcons = { intake: FileStack, sequence: Link2, rework: ScanLine, drift: Layers3 };
const moduleKeys = ["intake", "sequence", "rework", "drift"] as const;

export function ModuleGraphic({ kind }: { kind: Product["icon"] }) {
  switch (kind) {
    case "intake": return <div className="module-art art-intake">
      <span className="mono">TIME ALIGNMENT</span>
      <div className="file-slip"><span>Controller A</span><b>08:14:17</b><span>v1.2</span></div>
      <div className="file-slip shift"><span>Controller B</span><b>08:14:02</b><span>v1.1</span></div>
      <div className="art-out"><Clock3 size={17} aria-hidden /><span>+42 SEC</span><ArrowRight size={16} aria-hidden /><b>08:14:44</b></div>
    </div>;
    case "sequence": return <div className="module-art art-sequence"><span className="mono">S07 · JOINT COVERAGE</span><div className="two-links"><span>E04</span><span>E05</span></div><div className="joint-strip">{["01","02","03","04","05","06"].map(joint => <span key={joint} className={joint === "04" ? "joint-match" : joint === "05" ? "joint-open" : ""}>{joint}</span>)}</div><span className="mono">04 LINKED · 05 OPEN</span></div>;
    case "rework": return <div className="module-art art-rework"><div className="stamp"><Check size={26} aria-hidden /></div><div><span className="mono">CASE BH-104</span><strong>Reviewed</strong><small>1 open gap</small></div><div className="paper-rule" /></div>;
    case "drift": return <div className="module-art art-drift"><span className="mono">MAP VERSION REVIEW</span><div className="drift-grid"><span>Station</span><span>Prior</span><span>Recovery</span><b>S07</b><span>v2.3</span><span>v2.4</span><b>S12</b><span>v1.8</span><span className="missing-cell">Missing</span></div></div>;
  }
}

export function ProductGrid() {
  return <div className="product-grid">{products.map(product => {
    const Icon = productIcons[product.icon];
    return <Link data-reveal key={product.slug} href={`/products/${product.slug}/`} className={`product-card product-${product.icon}`}>
      <div className="product-head"><span className="icon-ring"><Icon size={21} aria-hidden /></span>{product.icon === "sequence" && <span className="badge">First paid module</span>}<ArrowUpRight className="card-arrow" size={23} aria-hidden /></div>
      <div><h3>{product.name}</h3><p>{product.lead}</p></div>
      <ModuleGraphic kind={product.icon} />
    </Link>;
  })}</div>;
}

export function FlowDiagram() {
  return <div className="flow-grid" aria-label="Evidence moves through four linked products">
    {products.map((product,index) => {
      const Icon = productIcons[product.icon];
      return <Link className={`flow-node flow-${moduleKeys[index]}`} key={product.slug} href={`/products/${product.slug}/`} data-reveal>
        <i className="flow-shape"><Icon size={25} aria-hidden /></i>
        <span>{["Load", "Compare", "Record", "Track"][index]}</span><strong>{product.name}</strong>
        {index < 3 && <ArrowRight className="flow-arrow" size={18} aria-hidden />}
      </Link>;
    })}
  </div>;
}

export function EvidenceFiles() {
  return <div className="evidence-files" aria-label="Controller records used in the simulated case">
    <div className="file-bracket" /><div className="evidence-file" data-reveal><FileStack size={23} aria-hidden /><span>Before restart</span><b>Controller A</b><small>Export v1.2 · Tool A17</small></div>
    <div className="restart-circle" aria-label="Restart at 08:14:27"><TriangleAlert size={21} aria-hidden /><span>Restart</span><time>08:14:27</time></div>
    <div className="evidence-file" data-reveal><FileStack size={23} aria-hidden /><span>After restart</span><b>Controller B</b><small>Export v1.1 · Tool B03</small></div>
  </div>;
}

export function Scorecard({ full = false }: { full?: boolean }) {
  return <div className="scorecard" data-reveal>
    <div className="score-head"><span className="mono">Evaluation scorecard</span><span className="status"><Circle size={10} aria-hidden /> Awaiting evaluation</span></div>
    <div className="score-grid">
      <div className="score-line score-label"><span>Outcome</span><span>Incumbent</span><span>BoltHandoff</span></div>
      {scorecard.map(([name,definition]) => <div className="score-line" key={name}><span><b>{name}</b>{full && <small>{definition}</small>}</span><span aria-label="Awaiting evaluation">—</span><span aria-label="Awaiting evaluation">—</span></div>)}
    </div>
    <p className="score-note">Both methods replay the same set of 30 eligible closed cases.</p>
  </div>;
}

export function PricingCards() {
  return <div className="pricing-cards">
    <div className="price-card price-pilot" data-reveal><p className="eyebrow">Interrupted Sequence</p><h3>Paid pilot</h3><p className="price">Scoped fee</p><p>Agree the comparison baseline, reviewer, and permitted records before setting the fee.</p><ButtonLink href="/pilot/" variant="dark">Scope a paid pilot</ButtonLink></div>
    <div className="price-card" data-reveal><p className="eyebrow">Proposed subscription</p><h3>Annual platform</h3><p className="price">US$72,000 <small>/ year</small></p><p>Pricing hypothesis. Billing, implementation, renewal, and controller scope are under validation.</p><ButtonLink href="/products/" variant="outline">Explore the products</ButtonLink></div>
  </div>;
}

export function FAQ({ limit }: { limit?: number }) {
  return <div className="faq">{faqs.slice(0,limit).map(([question,answer]) => <details key={question}><summary>{question}<span aria-hidden="true">+</span></summary><p>{answer}</p></details>)}</div>;
}

export function HeroArt({ path, alt, stamp }: { path: string; alt: string; stamp?: string }) {
  return <figure className="detail-art"><img data-parallax src={path} alt={alt} width={1536} height={1024} /><figcaption className="mono">{stamp ?? site.dataLabel}</figcaption></figure>;
}
