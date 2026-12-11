export const site = {
  name: "BoltHandoff",
  title: "Reconstruct the fastening sequence after a tool swap.",
  description: "Compare tightening records across a controller swap or restart. Inspect suggested joint links and keep missing evidence visible.",
  dataLabel: "DEMO · SIMULATED DATA",
};

export const products = [
  { slug: "trace-intake", name: "Trace Intake", icon: "intake", theme: "paper", lead: "Load controller exports and station time offsets.", title: "Bring both tightening histories into the review.", audience: "Line integration supervisors and manufacturing quality engineers.", input: "Permitted controller exports, station time offsets, and tool and station IDs.", steps: ["Load the before and after controller exports.", "Align station time while keeping raw timestamps visible.", "Flag a missing field or unknown offset for follow-up."], example: "Controller B reports 08:14:02. The documented +42 second offset puts the event at 08:14:44 on the station timeline.", output: "Referenced source items and reviewed normalization feed Interrupted Sequence.", question: "Can I compare the original timestamp?", answer: "Yes. The original source timestamp and the applied offset appear separately.", cta: "Inspect demo sources", href: "/demo/?view=sources" },
  { slug: "interrupted-sequence", name: "Interrupted Sequence", icon: "sequence", theme: "olive", lead: "Compare provisional joint histories around restarts and controller swaps.", title: "See which joint each event may belong to.", audience: "Manufacturing quality engineers and assembly quality heads.", input: "Expected joint positions, normalized tightening events, and station maps.", steps: ["Compare the expected joint list with the two event histories.", "Inspect event shapes, partial serials, station windows, tool IDs and maps.", "Accept or dispute a suggested association, or keep it unresolved."], example: "Two OK events map to position 04. Position 05 has no matched completion in the provided records.", output: "The proposed and reviewed history feeds Rework Record. Interrupted Sequence leads the paid pilot.", question: "What happens when evidence conflicts?", answer: "The reviewer sees the conflict and can leave the identity open with a reason.", cta: "Explore the demo", href: "/demo/" },
  { slug: "rework-record", name: "Rework Record", icon: "rework", theme: "clay", lead: "Record which events the investigator accepts or disputes.", title: "Capture the reviewer’s decision with its evidence.", audience: "Manufacturing quality engineers and the quality lead reviewing the record.", input: "A provisional history, the assigned reviewer and the versioned source references.", steps: ["Inspect the case and the original evidence.", "Record the review decision and its rationale.", "Export the reviewed record with any gaps that remain open."], example: "The reviewer accepts the position 04 association. The decision record still lists position 05 as an open completion-record gap.", output: "The site’s quality staff retain responsibility for rework and release.", question: "Can a reviewed record include an open gap?", answer: "Yes. The export preserves the decision and the open item separately.", cta: "View demo decision history", href: "/demo/?view=history" },
  { slug: "station-drift", name: "Station Drift", icon: "drift", theme: "ochre", lead: "Track recurring ambiguity linked to restart and mapping changes.", title: "Find the stations where joint identity keeps becoming unclear.", audience: "Integration supervisors and manufacturing quality engineers.", input: "Station identifiers, restart windows, fixture map versions and unresolved case records.", steps: ["Compare cases by station and mapping version.", "Open the contributing cases to inspect the source evidence.", "Ask the station owner to verify the version change or missing record."], example: "At S12, a restart overlaps two possible positions. The post-restart map is missing and joint identity stays unresolved.", output: "A list of cases and questions for the station owner. Additional controller brands and recovery cases are an expansion hypothesis.", question: "Does the pattern establish a cause?", answer: "It points reviewers to related cases and mapping versions to verify.", cta: "See the station remap use case", href: "/solutions/station-remap/" },
] as const;
export type Product = (typeof products)[number];

export const useCases = [
  { slug: "controller-swap", name: "Controller swap", eyebrow: "Two exports, one joint history", title: "Compare the records on either side of a tool swap.", description: "Bring the before and after exports onto one station timeline, then inspect which events belong to the same fixture position.", art: "/art/controllers.jpg", alt: "Two industrial tool-controller connectors", theme: "olive", steps: ["Open the before and after exports.", "Align the station times and compare the fixture maps.", "Keep the evidence gap with the decision."], evidence: "In case BH-104, E04 and E05 both suggest position 04. Position 05 remains open.", demo: "/demo/", label: "Open the controller-swap case" },
  { slug: "restart", name: "Line restart", eyebrow: "Unresolved joint identity", title: "Leave a joint open when the records cannot resolve it.", description: "Show two plausible positions and keep the missing evidence visible so the next reviewer knows what to request.", art: "/art/bore.jpg", alt: "Macro detail of a machined fixture bore", theme: "clay", steps: ["Inspect the restart window and partial serial.", "Compare the two possible positions.", "Request the missing post-restart station map."], evidence: "In case BH-118, the E14 record may point to position 02 or 03. The available evidence cannot distinguish them.", demo: "/demo/?case=BH-118", label: "Open the unresolved case" },
  { slug: "station-remap", name: "Station remap", eyebrow: "Mapping version review", title: "See what changed around the restart.", description: "Compare station mapping versions and identify the cases that need a closer look from the integration supervisor.", art: "/art/mapping.jpg", alt: "Three fixture mapping plates in a stacked view", theme: "ochre", steps: ["Find the contributing cases by station.", "Compare the fixture map versions.", "Ask the station owner to verify the mapping."], evidence: "Station S12 links these cases to a missing version. The station owner can verify the configuration before quality assigns identity.", demo: "/products/station-drift/", label: "Explore Station Drift" },
] as const;
export type UseCase = (typeof useCases)[number];

export const scorecard = [
  ["Correct links", "Event-to-joint associations that agree with the independently adjudicated identity."],
  ["Falsely merged joints", "Proposed groups that combine events belonging to distinct known joint identities."],
  ["Unresolved cases", "Cases left open because at least one eligible joint identity could not be resolved."],
] as const;

export const faqs = [
  ["Do we need live line access?", "The evaluation starts with authorized historical controller exports and validation records from one agreed scope."],
  ["Can we use our existing tools?", "Yes. Your strongest current process is the comparison baseline. Both methods replay the same set of closed cases."],
  ["What happens when evidence is insufficient?", "The joint identity or completion gap stays open. The reviewer can record why and request another source."],
  ["Does a review release a unit?", "Quality staff own rework and release. The review record carries the finding, supporting sources, and remaining gaps into their process."],
  ["How is annual pricing scoped?", "US$72,000 per year is a hypothesis. Billing unit, implementation effort, renewal criteria and supported controller scope are agreed during discovery."],
] as const;

export const sources = [
  { name: "ToolsNet 8 User Guide", href: "https://picontent.atlascopco.com/cont/external/short/html/ToolsNet_8/en-US/print-section.html?section=all" },
  { name: "ToolsNet Rework powered by SQS3", href: "https://www.atlascopco.com/content/dam/atlas-copco/industrial-technique/products/error-proofing/documents/20190515%20Toolsnet%20Rework%20folder%20Web%20LR.pdf" },
  { name: "Atlas Copco assembly software overview", href: "https://www.atlascopco.com/en-us/itba/expert-hub/articles/how-atlas-copcos-software-solutions-improve-your-production" },
];

export const resourceLinks = [
  { href: "/resources/annotated-controller-swap/", name: "Two OK records for position 04", lead: "An annotated walk-through of the fixture map, restart seam and open completion gap." },
  { href: "/resources/market-comparison/", name: "Compare with your current process", lead: "What Atlas Copco already documents and how to test the proposed BoltHandoff workflow." },
  { href: "/results/", name: "Evaluation scorecard", lead: "Agree how each method will score correct links, false merges and unresolved cases." },
];

export const pages = [
  ["why-change", "Why change"], ["solutions", "Use cases"], ["products", "Products"], ["platform", "Platform"],
  ["demo", "Simulated workbench"], ["request-demo", "Request a guided demo"], ["pilot", "Paid pilot"], ["pricing", "Pricing"],
  ["results", "Evaluation and feedback"], ["trust", "Trust"], ["resources", "Resources"],
  ["resources/annotated-controller-swap", "Annotated controller swap"], ["resources/market-comparison", "Market comparison"],
  ["about", "About"], ["team", "Team"], ["contact", "Contact"], ["privacy", "Privacy"], ["terms", "Terms"], ["sign-in", "Sign in"],
  ...products.map(item => [`products/${item.slug}`, item.name]),
  ...useCases.map(item => [`solutions/${item.slug}`, item.name]),
] as const;
