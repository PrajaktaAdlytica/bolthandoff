import { ButtonLink } from "@/components/site";

export default function NotFound() {
  return <section className="section page-head bg-paper"><div className="wrap"><p className="eyebrow">404</p><h1>This page is out of sequence.</h1><p className="lead">Return to BoltHandoff or open the case workbench.</p><div className="actions"><ButtonLink href="/" variant="dark">Back to home</ButtonLink><ButtonLink href="/demo/" variant="outline">Explore the demo</ButtonLink><ButtonLink href="/products/" variant="outline">All products</ButtonLink></div></div></section>;
}
