import Link from "next/link";
import { ArrowRight, ArrowUpRight, CircleAlert, FileText, UserRound } from "lucide-react";
import type { ReactNode } from "react";
import { Brand } from "@/components/branding";
import { ButtonLink } from "@/components/site";
import { Intake, SignInPreview } from "@/components/intake";
import { Workbench } from "@/components/workbench";
import { CaseStory } from "@/components/stories";
import { FixtureInspection } from "@/components/fixture-inspection";
import { RouteJump, RouteOpening, RouteSectionLinks, SceneStage } from "@/components/route-cinema";
import { RouteMotion } from "@/components/route-motion";
import { EvidenceFiles, FAQ, FlowDiagram, HeroArt, PricingCards, ProductGrid, Scorecard } from "@/components/visuals";
import { events } from "@/lib/cases";
import { products, resourceLinks, site, sources, useCases } from "@/lib/content";
import type { Product, UseCase } from "@/lib/content";

function PageHead({ label, title, text, children, art, theme = "" }: {
  label: string; title: string; text: string; children?: ReactNode; art?: { src:string; alt:string }; theme?: string;
}) {
  return <section className={`page-head section ${theme} ${art ? "page-with-art" : ""}`}><div className="wrap page-heading">
    <div><p className="eyebrow">{label}</p><h1>{title}</h1><p className="lead">{text}</p>{children && <div className="actions">{children}</div>}</div>
    {art && <HeroArt path={art.src} alt={art.alt} />}
  </div></section>;
}

function Section({ children, className = "", id }: { children: ReactNode; className?: string; id?: string }) {
  return <section className={`section inner-section ${className}`} id={id}><div className="wrap">{children}</div></section>;
}

function ReadingList({ items }: { items: ReadonlyArray<{ name: string; href: string; lead: string }> }) {
  return <div className="reading-list">{items.map(item => <Link data-reveal key={item.href} href={item.href}><FileText size={22} aria-hidden /><div><h3>{item.name}</h3><p>{item.lead}</p></div><ArrowUpRight size={24} aria-hidden /></Link>)}</div>;
}

function StepList({ items, track = false }: { items: readonly string[]; track?: boolean }) {
  return <ol className={`detail-steps${track ? " route-track" : ""}`} data-route-track={track || undefined}>
    {items.map((item, index) => <li data-route-item={track || undefined} data-reveal={track ? undefined : true} key={item}>
      <span className="mono">{String(index + 1).padStart(2, "0")}</span>{item}
    </li>)}
  </ol>;
}

function CaseCards() {
  return <div className="case-cards">{useCases.map(item => <Link data-reveal key={item.slug} className="case-tile" href={`/solutions/${item.slug}/`}><img src={item.art} alt={item.alt} width={1536} height={1024} loading="lazy" /><div><p className="eyebrow">{item.eyebrow}</p><h3>{item.name}</h3><p>{item.description}</p><ArrowUpRight size={21} aria-hidden /></div></Link>)}</div>;
}

export function ProductPage({ product }: { product: Product }) {
  const sequence = product.icon === "sequence";
  const next = products[products.indexOf(product) + 1];
  return <div className={`cinema-page cinema-${product.icon}`}>
    <RouteOpening scene={product.icon} label={sequence ? `${product.name} · Paid pilot` : product.name}
      title={product.title} text={product.lead} dark={sequence}
      actions={<><ButtonLink href={product.href} variant={sequence ? "light" : "dark"}>{product.cta}</ButtonLink><ButtonLink href="/pilot/" variant="outline">Request a paid pilot</ButtonLink></>}>
      {sequence && <RouteJump to="fixture-inspection">Inspect the 3D fixture</RouteJump>}
    </RouteOpening>
    <Section className="route-workflow" id="workflow">
      <div className="detail-columns">
        <div><p className="eyebrow">Workflow</p><h2>{product.name} in practice.</h2><StepList items={product.steps} track /></div>
        <div className="detail-block" data-reveal>
          <h3>Built for</h3><p>{product.audience}</p><h3>Inputs</h3><p>{product.input}</p><h3>Handoff</h3><p>{product.output}</p>
        </div>
      </div>
    </Section>
    {sequence && <FixtureInspection />}
    <Section className="product-example route-example dark">
      <div className="detail-columns">
        <div data-reveal><p className="eyebrow">{site.dataLabel}</p><h2>See it in the case.</h2><p className="lead">{product.example}</p><ButtonLink href={product.href} variant="light">{product.cta}</ButtonLink></div>
        <figure className="module-preview product-capture" data-route-capture>
          <img src={`/art/product-${product.slug}.jpg`} alt={`Rendered ${product.name} preview using simulated records`} loading="lazy" /><figcaption className="mono">{site.dataLabel}</figcaption>
        </figure>
      </div>
    </Section>
    <Section className="route-workflow">
      <div className="detail-columns">
        <div><h2>Before you start.</h2><div className="faq"><details><summary>{product.question}<span aria-hidden="true">+</span></summary><p>{product.answer}</p></details></div></div>
        <div className="route-track" data-route-track>
          <RouteSectionLinks links={[
            { label: next?.name ?? "Platform", description: next?.lead ?? "Follow a case from export to decision.", href: next ? `/products/${next.slug}/` : "/platform/" },
            { label: "All products", description: "See the four parts of the review.", href: "/products/" },
          ]} />
        </div>
      </div>
    </Section>
    <RouteMotion />
  </div>;
}

export function CasePage({ item }: { item: UseCase }) {
  return <>
    <PageHead label={item.name} title={item.title} text={item.description} art={{src:item.art,alt:item.alt}} theme={`bg-${item.theme}`}><ButtonLink href={item.demo} variant="light">{item.label}</ButtonLink></PageHead>
    <Section><div className="detail-columns"><div><h2>Follow the review.</h2><StepList items={item.steps} /></div><div className="detail-block" data-reveal><p className="eyebrow">{site.dataLabel}</p><h3>{item.eyebrow}</h3><p>{item.evidence}</p><ButtonLink href="/pilot/" variant="outline">Compare your own closed cases</ButtonLink></div></div></Section>
    <Section className="bg-paper"><h2>Explore another disruption.</h2><CaseCards /></Section>
  </>;
}

export function ProductsPage() {
  return <div className="cinema-page cinema-products">
    <RouteOpening scene="products" label="Product portfolio" title="Four products for one interrupted fastening review."
      text="Load the evidence, compare joint histories, capture a decision and track recurring ambiguity."
      actions={<><ButtonLink href="/products/interrupted-sequence/" variant="dark">Explore Interrupted Sequence</ButtonLink><ButtonLink href="/pilot/" variant="outline">Request a paid pilot</ButtonLink></>}>
      <RouteJump to="product-portfolio">See the four products</RouteJump>
    </RouteOpening>
    <Section className="route-card-band" id="product-portfolio">
      <div className="split-heading" data-reveal><h2>Choose a part of the workflow.</h2><p className="lead">Interrupted Sequence leads the paid evaluation.</p></div>
      <ProductGrid />
    </Section>
    <Section className="dark"><h2>One connected review.</h2><div className="route-track" data-route-track><FlowDiagram /></div></Section>
    <RouteMotion />
  </div>;
}

export function SolutionsPage() {
  return <><PageHead label="Use cases" title="What interrupted the fastening history?" text="Choose a controller swap, restart, or station remap. Each example shows what the reviewer can examine using simulated records." art={{src:"/art/controllers.jpg",alt:"Industrial controller connections"}} theme="bg-paper" /><Section><CaseCards /></Section><Section className="bg-olive"><h2>Find what you need for your role.</h2><ReadingList items={[{name:"Assembly quality head", lead:"Scope a retrospective comparison with your current workflow.",href:"/pilot/"},{name:"Manufacturing quality engineer",lead:"Inspect the workbench and record a decision.",href:"/demo/"},{name:"Line integration supervisor",lead:"See which exports and offsets the review needs.",href:"/products/trace-intake/"}]} /></Section></>;
}

export function WhyChangePage() {
  return <><PageHead label="Why change" title="A complete count can hide an incomplete history." text="After an interruption, two files can each look plausible. Compare them with the expected joint list to see which position still lacks a matching result." art={{src:"/art/fixture.jpg",alt:"A fixture with six fastening positions"}}><ButtonLink href="/demo/" variant="dark">Inspect the example</ButtonLink></PageHead><CaseStory standalone /><Section><EvidenceFiles /><p>Preserve both facts in the handoff: the duplicate result on position 04 and the record gap on position 05.</p></Section></>;
}

export function PlatformPage() {
  return <div className="cinema-page cinema-platform">
    <RouteOpening scene="platform" label="Platform" title="Follow the evidence from export to decision."
      text="Preserve the original records and station context. Compare joint identities and keep the reviewer’s decision with its source evidence." dark
      actions={<><ButtonLink href="/demo/" variant="light">Open the demo workbench</ButtonLink><ButtonLink href="/pilot/" variant="outline">Request a paid pilot</ButtonLink></>}>
      <RouteJump to="platform-workflow">Follow the workflow</RouteJump>
    </RouteOpening>
    <Section className="route-card-band" id="platform-workflow">
      <div className="split-heading" data-reveal><h2>Four products, one handoff.</h2><p className="lead">Each step carries the same source references forward.</p></div>
      <div className="route-track" data-route-track><FlowDiagram /></div>
    </Section>
    <FixtureInspection />
    <Section className="route-workflow">
      <div className="detail-columns"><div><p className="eyebrow">Deployment scope</p><h2>Start with one authorized scope.</h2><ButtonLink href="/trust/" variant="outline">Review data responsibilities</ButtonLink></div>
        <StepList track items={["A data owner approves the exports and station context.", "A named reviewer verifies associations and records open items.", "The site agrees who may export the review and keeps control of release."]} />
      </div>
    </Section>
    <RouteMotion />
  </div>;
}

export function DemoPage() {
  return <><PageHead label="Interactive product demo" title="Review an interrupted fastening sequence." text="Choose a fictional case, compare the source evidence and record a decision in your browser session." theme="demo-heading" /><Section className="demo-page"><Workbench /><div className="demo-follow"><p>Interested in testing the same workflow on your records?</p><ButtonLink href="/pilot/" variant="dark">Request a paid pilot</ButtonLink><ButtonLink href="/request-demo/" variant="outline">Request a guided demo</ButtonLink></div></Section></>;
}

export function PilotPage() {
  return <div className="cinema-page cinema-pilot">
    <RouteOpening scene="pilot" label="Paid pilot · Interrupted Sequence" title="Put Interrupted Sequence against your current process."
      text="Replay 30 closed interruptions with known joint identities. Compare correct links, false merges and unresolved cases against the strongest current method." dark
      actions={<><ButtonLink href="#pilot-intake" variant="light">Start the pilot request</ButtonLink><ButtonLink href="/demo/" variant="outline">Inspect the example</ButtonLink></>} />
    <Section className="route-workflow" id="pilot-intake">
      <div className="route-form-layout">
        <div><p className="eyebrow">Evaluation plan</p><h2>Bring a scope the site can authorize.</h2>
          <StepList track items={["Identify the budget owner, data owner and named reviewer.", "Agree on the authorized records, ground truth and incumbent baseline.", "Score the same 30 cases and review the evidence together."]} />
          <RouteJump to="evaluation-scorecard">See how cases are scored</RouteJump>
        </div>
        <div className="route-form-card"><h2 className="panel-heading">Request a paid pilot.</h2><Intake kind="pilot" /></div>
      </div>
    </Section>
    <Section className="route-card-band" id="evaluation-scorecard">
      <div className="route-score-layout"><div><p className="eyebrow">Score both methods</p><h2>Agree how you’ll measure the result.</h2><ButtonLink href="/results/" variant="outline">Review evaluation criteria</ButtonLink></div><div data-route-capture><Scorecard /></div></div>
    </Section>
    <RouteMotion />
  </div>;
}

export function PricingPage() {
  return <div className="cinema-page cinema-pricing">
    <RouteOpening scene="pricing" label="Pricing" title="Start with an evaluation."
      text="Interrupted Sequence is the first paid module. Agree the permitted data, comparison baseline and reviewer before setting the pilot fee."
      actions={<><ButtonLink href="#pricing-options" variant="dark">View pricing options</ButtonLink><ButtonLink href="/pilot/" variant="outline">Request a paid pilot</ButtonLink></>} />
    <Section className="route-pricing-options route-card-band" id="pricing-options">
      <div className="split-heading" data-reveal><h2>Pilot and annual platform.</h2><p className="lead">Scope the evaluation first. Use the findings to decide whether to move to an annual agreement.</p></div>
      <div className="route-track" data-route-track><PricingCards /></div>
    </Section>
    <Section className="route-workflow">
      <div className="detail-columns"><div><h2>Pricing and implementation questions.</h2><ButtonLink href="/contact/" variant="outline">Discuss your scope</ButtonLink></div><FAQ /></div>
    </Section>
    <RouteMotion />
  </div>;
}

export function ResultsPage() {
  return <><PageHead label="Evaluation and feedback" title="How we’ll judge the reconstruction." text="A funded evaluation measures how well each method links the same events to known joint identities. Results are recorded after an approved evaluation." theme="bg-paper" /><Section><Scorecard full /><div className="score-explanation"><h2>Compare both methods on the same records.</h2><p>Agree the scope, case mix, ground-truth method, false-merge tolerance and rules for unresolved cases before scoring. Keep pre-review suggestions and final reviewer decisions visible separately.</p><div className="actions"><ButtonLink href="/demo/" variant="dark">View the simulated case</ButtonLink><ButtonLink href="/contact/?topic=feedback" variant="outline">Share demo feedback</ButtonLink></div></div></Section></>;
}

export function TrustPage() {
  return <><PageHead label="Trust and governance" title="Agree who can provide, review and export the records." text="The pilot starts with records permitted for one scope, a named reviewer and a credible method for verifying joint identity." theme="dark" /><Section><div className="detail-columns"><div><h2>Ownership stays visible.</h2><StepList items={["Provide. A named data owner authorizes the source records and station context.","Review. A manufacturing quality engineer checks the proposed associations and gaps.","Export. The site agrees who can access the summary and owns rework and release."]} /></div><div className="detail-block"><h3>Public preview</h3><p>All demo records are fictional. Actions stay in your browser session. The preview has no file upload.</p><h3>Evaluation records</h3><p>Access, handling, retention and export responsibilities are agreed before source records are shared.</p><ButtonLink href="/contact/" variant="dark">Discuss data requirements</ButtonLink></div></div></Section></>;
}

export function ResourcesPage() {
  return <><PageHead label="Resources" title="Start with one interrupted tightening history." text="Read the annotated case, review the incumbent capabilities and see how an evaluation would measure the result." theme="bg-paper" /><Section><ReadingList items={resourceLinks} /></Section></>;
}

export function AnnotatedPage() {
  return <>
    <PageHead label="Annotated case · BH-104" title="Two OK records for position 04." text="Both exports contain OK results. After aligning station time and inspecting the maps, the reviewer can support the repeat association and keep the missing completion evidence visible." art={{src:"/art/fixture.jpg",alt:"A six-position fixture"}}><ButtonLink href="/demo/?view=sources" variant="dark">Inspect the live demo case</ButtonLink></PageHead>
    <Section><p className="badge">{site.dataLabel}</p><h2>Record-by-record comparison.</h2><p>Controller B uses a +42-second station offset. The station restart was recorded at 08:14:27.</p><div className="data-table-wrap" tabIndex={0} aria-label="Scrollable table of simulated tightening records"><table><caption>Station S07 · 18 November 2026</caption><thead><tr><th scope="col">Event</th><th scope="col">Controller / tool</th><th scope="col">Raw</th><th scope="col">Aligned</th><th scope="col">Joint</th></tr></thead><tbody>{events.map(e=><tr key={e.id}><th scope="row">{e.id}</th><td>{e.controller} / {e.tool}</td><td>{e.raw}</td><td>{e.time}</td><td>{e.joint}</td></tr>)}</tbody></table></div><div className="callout"><CircleAlert size={22} aria-hidden /><div><h3>Position 05 remains open.</h3><p>Fixture Map v2.3 links A-04 to position 04. Recovery Map v2.4 links B-01 to the same joint. The supplied records leave position 05 without a match.</p></div></div></Section>
  </>;
}

export function MarketPage() {
  return <><PageHead label="Market comparison" title="Start with the tools your team already uses." text="Atlas Copco documents tightening data collection, traces, sequence control and rework. The paid evaluation compares the same cases against your strongest current process." theme="bg-paper" /><Section><div className="detail-columns"><div><h2>Where the workflows overlap.</h2><p>ToolsNet 8 collects and analyzes tightening data and supports detailed result, trace and production analysis. Atlas Copco’s assembly system also documents guided sequence control and rework, with repair records linked to the production history.</p><p>BoltHandoff proposes joint-level reconstruction across an interruption before disposition. The retrospective tests whether it adds usable evidence on the same closed records.</p><ButtonLink href="/pilot/" variant="dark">Compare on your records</ButtonLink></div><div className="detail-block"><h3>Official sources</h3><ul className="source-links">{sources.map(source => <li key={source.href}><a href={source.href}>{source.name} <ArrowUpRight size={15} aria-hidden /></a></li>)}</ul></div></div></Section></>;
}

const foundingTeam = [
  {
    name: "Elena Marín",
    role: "Founder · Product",
    bio: "Shapes how assembly teams review interrupted tightening sequences and handoffs.",
    image: "/art/team/elena-marin.webp",
  },
  {
    name: "Marcus Reed",
    role: "Engineering Lead",
    bio: "Connects controller histories, timestamps and fixture maps to the original records.",
    image: "/art/team/marcus-reed.webp",
  },
  {
    name: "Rhea Mehta",
    role: "Manufacturing Quality Lead",
    bio: "Designs the review steps for unresolved joints and missing completion evidence.",
    image: "/art/team/rhea-mehta.webp",
  },
];

export function AboutPage() {
  return <><PageHead label="About BoltHandoff" title="Give quality engineers a shared record after a fastening interruption." text="BoltHandoff is a research-stage concept in Factory Quality & Changeovers. We’re inviting assembly quality leaders and tool integrators to evaluate it using closed, authorized cases." art={{src:"/art/controllers.jpg",alt:"Industrial controller couplers and a tooling plate"}} theme="bg-olive" /><Section><div className="detail-columns"><h2>Build from the source evidence.</h2><div className="prose"><p>Our mission is to make a controller handoff examinable. Compare the original histories, see what supports each proposed link, and keep the reviewer’s decision with the remaining gaps.</p><p>The initial pilot focuses on Interrupted Sequence. We’ll evaluate how well it works with the buyer’s authorized records and current workflow before expanding the supported cases.</p><ButtonLink href="/contact/" variant="dark">Talk about an evaluation</ButtonLink></div></div></Section>
    <section className="inner-section founding-team bg-paper" id="founding-team" aria-labelledby="founding-team-title">
      <div className="wrap">
        <header className="founding-team-heading">
          <h2 id="founding-team-title">Founding team</h2>
          <p className="muted">Fictional profiles and AI-generated portraits for the BoltHandoff concept.</p>
        </header>
        <ul className="founding-team-list" role="list">
          {foundingTeam.map(member => (
            <li key={member.image}>
              <img src={member.image} alt="" width={800} height={1000} loading="lazy" />
              <div className="founding-team-profile">
                <h3>{member.name}</h3>
                <p className="founding-team-role">{member.role}</p>
                <p className="muted">{member.bio}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  </>;
}

export function ContactPage({ guided = false }: { guided?: boolean }) {
  if (guided) return <div className="cinema-page cinema-guided">
    <RouteOpening scene="guided" label="Guided demo" title="Walk through the case with BoltHandoff."
      text="Choose the product you’d like to discuss and follow a reviewer from source to decision."
      actions={<><ButtonLink href="#guided-intake" variant="dark">Request a walkthrough</ButtonLink><ButtonLink href="/demo/" variant="outline">Explore the demo</ButtonLink></>} />
    <Section className="route-workflow" id="guided-intake"><div className="route-form-layout">
      <div><h2>Choose a workflow.</h2><p>Use general context for the walkthrough. Record sharing is agreed during an authorized evaluation.</p></div>
      <div className="route-form-card"><Intake kind="guided-demo" /></div>
    </div></Section>
    <RouteMotion />
  </div>;

  return <>
    <PageHead label="Contact" title="Talk through the interruption with us." text="Use this form for product questions, integration discussions or feedback on the demo." theme="bg-paper" />
    <Section><div className="detail-columns"><div><h2>Tell us about the workflow.</h2><p>Use general context rather than production records. We’ll agree what can be shared before a paid evaluation.</p><ButtonLink href="/pilot/" variant="outline">Request a paid pilot</ButtonLink></div><Intake kind="contact" /></div></Section>
  </>;
}

export function LegalPage({ kind }: { kind: "privacy" | "terms" }) {
  const privacy = kind === "privacy";
  return <><PageHead label={privacy ? "Privacy" : "Terms"} title={privacy ? "Privacy and demo data." : "Using the BoltHandoff preview."} text={privacy ? "The preview uses fictional records and keeps decisions in the browser session." : "The public workbench illustrates a fictional investigation."} theme="bg-paper" /><Section><div className="prose legal">
    <p className="badge">Preview notice</p>
    {privacy ? <><h2>Demo and inquiry data</h2><p>Case decisions remain in the current browser’s session storage. Reset the demo to clear them. The inquiry forms demonstrate the flow and do not transmit the entered values. Local event hooks exclude case notes, source records, IDs and form values. No third-party analytics provider is configured.</p><h2>Paid evaluation data</h2><p>Production records are shared only under a separately agreed authorized evaluation scope. Access, retention and export arrangements will be defined before exchange.</p></> : <><h2>Simulated workbench</h2><p>The preview and export are labeled DEMO · SIMULATED DATA. They illustrate evidence review and are intended for evaluation and discussion. The site’s quality team retains authority for rework and release.</p><h2>Paid evaluations</h2><p>Any paid evaluation uses separately agreed commercial terms, authorized records and an agreed review method.</p></>}
    <Link className="text-link" href="/contact/">Contact BoltHandoff <ArrowRight size={17} aria-hidden /></Link>
  </div></Section></>;
}

export function SignInPage() {
  return <div className="cinema-page cinema-access">
    <section className="route-access">
      <div className="wrap">
        <div className="route-access-heading">
          <p className="eyebrow" data-route-entry><UserRound size={16} aria-hidden />Workspace</p>
          <h1 data-route-entry>Sign in to your review workspace.</h1>
          <p className="lead" data-route-entry>Review the evidence and keep the decision with its source records.</p>
        </div>
        <SceneStage scene="access" />
        <div className="route-form-card" data-route-entry><Brand /><h2>Workspace preview</h2><SignInPreview /></div>
      </div>
    </section>
    <RouteMotion />
  </div>;
}
