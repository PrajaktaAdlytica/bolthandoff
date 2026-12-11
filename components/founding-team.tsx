import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

const foundingTeam = [
  {
    name: "Elena Marín",
    role: "Founder · Product",
    bio: "Shapes how assembly teams review interrupted tightening sequences and handoffs.",
    slug: "elena-marin",
    image: "/art/team/elena-marin.webp",
  },
  {
    name: "Marcus Reed",
    role: "Engineering Lead",
    bio: "Connects controller histories, timestamps and fixture maps to the original records.",
    slug: "marcus-reed",
    image: "/art/team/marcus-reed.webp",
  },
  {
    name: "Rhea Mehta",
    role: "Manufacturing Quality Lead",
    bio: "Designs the review steps for unresolved joints and missing completion evidence.",
    slug: "rhea-mehta",
    image: "/art/team/rhea-mehta.webp",
  },
];

export function FoundingTeam({ full = false }: { full?: boolean }) {
  return (
    <section className="inner-section founding-team bg-paper" id="founding-team" aria-labelledby="founding-team-title">
      <div className="wrap">
        <header className="founding-team-heading">
          {full ? <h1 id="founding-team-title">The people behind BoltHandoff.</h1> : <h2 id="founding-team-title">Founding team</h2>}
          <p className="muted">Fictional profiles and AI-generated portraits for the BoltHandoff concept.</p>
        </header>
        <ul className="founding-team-list" role="list">
          {foundingTeam.map(member => {
            const portrait = (
              <div className="founding-team-portrait">
                <img src={member.image} alt="" width={800} height={1000} loading="lazy" decoding="async" />
              </div>
            );
            const profile = (
              <div className="founding-team-profile">
                {full ? <h2>{member.name}</h2> : <h3>{member.name}</h3>}
                <p className="founding-team-role">{member.role}</p>
                <p className="muted">{member.bio}</p>
              </div>
            );
            return (
              <li key={member.slug} id={full ? member.slug : undefined}>
                {full ? <>{portrait}{profile}</> : (
                  <Link className="founding-team-card" href={`/team/#${member.slug}`}>
                    {portrait}{profile}
                    <ArrowUpRight className="founding-team-arrow" size={19} aria-hidden />
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
        <Link className="text-link founding-team-link" href={full ? "/about/" : "/team/"}>
          {full ? "About BoltHandoff" : "View the Team page"} <ArrowUpRight size={16} aria-hidden />
        </Link>
      </div>
    </section>
  );
}
