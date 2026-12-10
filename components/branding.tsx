import Link from "next/link";

type BrandTone = "light" | "dark";

export function Brand({ tone = "light" }: { tone?: BrandTone }) {
  return <Link className="brand" href="/" aria-label="BoltHandoff home">
    <img src={`/brand/lockup-${tone}.svg`} alt="" width={261} height={64} />
  </Link>;
}

export function BrandMark({ tone = "light", size = 24 }: { tone?: BrandTone; size?: number }) {
  return <img className="brand-symbol" src={`/brand/mark-${tone}.svg`} alt="" width={size} height={size} />;
}
