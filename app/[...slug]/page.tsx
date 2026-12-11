import "../route-cinema.css";
import "../fixture-inspection.css";
import type { Metadata } from "next";
import { FoundingTeam } from "@/components/founding-team";
import { notFound } from "next/navigation";
import { pages, products, site, useCases } from "@/lib/content";
import {
  AboutPage, AnnotatedPage, CasePage, ContactPage, DemoPage, LegalPage, MarketPage,
  PilotPage, PlatformPage, PricingPage, ProductPage, ProductsPage, ResourcesPage,
  ResultsPage, SignInPage, SolutionsPage, TrustPage, WhyChangePage,
} from "@/components/detail-pages";

type Props = { params: Promise<{ slug: string[] }> };
export const dynamicParams = false;

export function generateStaticParams() {
  return pages.map(([path]) => ({ slug: path.split("/") }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slug = (await params).slug.join("/");
  const entry = pages.find(([path]) => path === slug);
  const product = products.find(item => slug === `products/${item.slug}`);
  const useCase = useCases.find(item => slug === `solutions/${item.slug}`);
  return { title: entry?.[1] ?? site.name, description: product?.lead ?? useCase?.description ?? site.description };
}

export default async function DetailPage({ params }: Props) {
  const slug = (await params).slug.join("/");
  const product = products.find(item => slug === `products/${item.slug}`);
  if (product) return <ProductPage product={product} />;
  const useCase = useCases.find(item => slug === `solutions/${item.slug}`);
  if (useCase) return <CasePage item={useCase} />;

  switch (slug) {
    case "why-change": return <WhyChangePage />;
    case "solutions": return <SolutionsPage />;
    case "products": return <ProductsPage />;
    case "platform": return <PlatformPage />;
    case "demo": return <DemoPage />;
    case "request-demo": return <ContactPage guided />;
    case "pilot": return <PilotPage />;
    case "pricing": return <PricingPage />;
    case "results": return <ResultsPage />;
    case "trust": return <TrustPage />;
    case "resources": return <ResourcesPage />;
    case "resources/annotated-controller-swap": return <AnnotatedPage />;
    case "resources/market-comparison": return <MarketPage />;
    case "team": return <FoundingTeam full />;
    case "about": return <AboutPage />;
    case "contact": return <ContactPage />;
    case "privacy": return <LegalPage kind="privacy" />;
    case "terms": return <LegalPage kind="terms" />;
    case "sign-in": return <SignInPage />;
    default: return notFound();
  }
}
