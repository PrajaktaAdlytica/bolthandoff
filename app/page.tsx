import { ArrowRight, Asterisk, CircleDot, Fingerprint, LockKeyhole, Square, Triangle } from "lucide-react";
import Link from "next/link";
import { Aperture } from "@/components/aperture";
import { FixtureInspection } from "@/components/fixture-inspection";
import { FoundingTeam } from "@/components/founding-team";
import { Hero } from "@/components/hero";
import { HomeChoreography } from "@/components/home-choreography";
import "./home-chapters.css";
import "./fixture-inspection.css";
import { ButtonLink } from "@/components/site";
import { CaseStory, UseCaseRail } from "@/components/stories";
import { EvidenceFiles, FAQ, FlowDiagram, PricingCards, ProductGrid, Scorecard } from "@/components/visuals";
import { Workbench } from "@/components/workbench";

export default function Home() {
  return <div id="home-chapters">
    <Aperture />
    <Hero />
    <section className="section evidence-intro" aria-labelledby="evidence-title">
      <div className="record-ribbon" aria-hidden="true" />
      <div className="wrap evidence-intro-inner">
        <div data-reveal><p className="eyebrow">The sample case</p><h2 id="evidence-title">Start with the records.</h2><p>Two controller exports. Six OK events. One expected position without a matching result.</p><Link className="text-link" href="/resources/annotated-controller-swap/">Read the annotated case <ArrowRight size={17} aria-hidden /></Link></div>
        <EvidenceFiles />
      </div>
    </section>
    <CaseStory />
    <section className="solution-sequence section" aria-labelledby="solution-title">
      <div className="solution-scene bg-clay">
      <div className="solution-picture">
        <picture><source media="(max-width: 680px)" srcSet="/art/bore-mobile.jpg" /><img src="/art/bore.jpg" className="solution-camera" alt="Precision machining rings on a metal bore" loading="lazy" width={1536} height={1024} /></picture>
        <div className="solution-grid" aria-hidden="true" />
        <svg className="solution-optics" viewBox="0 0 540 470" aria-hidden="true">
          <circle cx="278" cy="235" r="130" /><circle cx="278" cy="235" r="151" />
          <circle cx="278" cy="235" r="178" strokeDasharray="3 9" />
          <path d="M278 17V65M278 405v48M60 235h48m340 0h48M126 84l25 25m254 253 25 25m-1-303-24 25M152 362l-25 25" />
          <path className="solution-optics-lead" d="M429 235h62l33-38" />
        </svg>
        <div className="solution-register" aria-hidden="true"><span>E04 + E05</span><i /><strong>04</strong></div>
      </div>
      <div className="wrap solution-wrap"><div className="solution-copy" data-reveal><p className="eyebrow">The solution</p><h2 id="solution-title">Bring the histories into one review.</h2><p className="lead">A sequence model compares event shapes, partial serials, station windows and tool IDs across vendors. See the links the evidence supports and the positions that stay open.</p><div className="solution-equation"><span>E04</span><i>+</i><span>E05</span><ArrowRight size={23} aria-hidden /><strong>04</strong></div><ButtonLink variant="light" href="/platform/">See how the platform works</ButtonLink></div></div>
      </div>
    </section>
    <section className="section products-section" id="products"><div className="product-calibration" aria-hidden="true" /><div className="wrap">
      <div className="split-heading" data-reveal><div><p className="eyebrow">Product suite</p><h2>Four products.<br />One shared record.</h2></div><p className="lead">Start with Interrupted Sequence. Bring in approved records, review the suggested history, and see where ambiguity recurs.</p></div>
      <ProductGrid />
    </div></section>
    <section className="section platform-scene dark"><div className="platform-squares" aria-hidden="true" data-sculpt /><div className="wrap">
      <div className="split-heading" data-reveal><div><p className="eyebrow">The platform</p><h2>Follow the evidence<br />from export to decision.</h2></div><p className="lead">Source versions, proposed links and reviewer decisions stay attached to the case, including every unresolved position.</p></div>
      <div className="platform-routing"><i className="platform-bus" aria-hidden="true" /><FlowDiagram /></div>
      <ButtonLink href="/platform/" variant="outline">Explore the platform</ButtonLink>
    </div></section>
    <FixtureInspection />
    <section className="section workbench-section" id="workbench"><div className="wrap">
      <div className="split-heading" data-reveal><div><p className="eyebrow">Interrupted Sequence workbench</p><h2>Open the evidence<br />behind position four.</h2></div><p className="lead">Compare the source versions, inspect the suggestion, and see why the gap stays open.</p></div>
      <div className="workbench-approach"><div className="bench-outline" aria-hidden="true" /><Workbench preview /></div>
    </div></section>
    <UseCaseRail />
    <section className="section pilot-scene"><div className="pilot-overlay" aria-hidden="true" /><div className="wrap pilot-grid">
      <div data-reveal><p className="eyebrow">Paid pilot</p><h2>Replay 30 interruptions with known joint identities.</h2><p className="lead">Put Interrupted Sequence against your strongest current method. Agree the baseline and score both methods on the same authorized records.</p><ButtonLink href="/pilot/" variant="dark">Request a paid pilot</ButtonLink></div>
      <Scorecard />
    </div></section>
    <section className="section feedback-scene bg-olive"><div className="feedback-sketch" aria-hidden="true"><CircleDot data-sculpt /><Square data-sculpt /><Triangle data-sculpt /></div><div className="wrap split-heading" data-reveal>
      <div><p className="eyebrow">Reviewer feedback</p><h2>What would your reviewer challenge?</h2></div>
      <div className="review-prompt"><i className="review-rule" aria-hidden="true" /><Asterisk size={24} aria-hidden /><p>Can I trace this link to the right source and see why a joint stayed open?</p><Link className="text-link" href="/contact/?topic=feedback">Share demo feedback <ArrowRight size={17} aria-hidden /></Link></div>
    </div></section>
    <section className="section trust-scene"><div className="wrap">
      <div className="split-heading" data-reveal><div><p className="eyebrow">Data and responsibility</p><h2>Your quality team owns the decision.</h2></div><p className="lead">Agree who can provide, review and export records for one authorized scope. Site quality staff retain rework and release authority.</p></div>
      <div className="trust-grid"><i className="trust-thread" aria-hidden="true" /><article><Square size={22} aria-hidden /><h3>Provide</h3><p>The data owner approves the records and validation method.</p></article><article><Fingerprint size={24} aria-hidden /><h3>Review</h3><p>A named reviewer inspects the links and supports the decision.</p></article><article><LockKeyhole size={22} aria-hidden /><h3>Export</h3><p>Preserve the finding and any gap for the site’s quality process.</p></article></div>
      <Link className="text-link" href="/trust/">Review data responsibilities <ArrowRight size={17} aria-hidden /></Link>
    </div></section>
    <section className="section commerce-scene"><div className="commercial-rule" aria-hidden="true" /><div className="wrap">
      <p className="eyebrow">Pricing and scope</p><h2 data-reveal>Start with a scoped evaluation.</h2><PricingCards />
      <div className="home-faq"><h3>Before you bring a case.</h3><FAQ limit={4} /></div>
    </div></section>
    <FoundingTeam />
    <section className="section final-scene dark">
      <div className="final-photo" aria-hidden="true">
        <picture><source media="(max-width: 680px)" srcSet="/art/closing-mobile.jpg" /><img src="/art/closing.jpg" alt="" loading="lazy" width={1536} height={1024} /></picture>
      </div>
      <div className="closing-iris" aria-hidden="true" />
      <div className="wrap"><div data-reveal><p className="eyebrow">Bring a closed case</p><h2>When did a tool swap<br />last delay a decision?</h2><p className="lead">Tell us which closed cases you would replay and who can review the evidence with us.</p><div className="actions"><ButtonLink href="/pilot/">Request a paid pilot</ButtonLink><ButtonLink href="/demo/" variant="outline">Explore the demo</ButtonLink></div></div></div>
    </section>
    <HomeChoreography />
  </div>;
}
