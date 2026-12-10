export type EventRecord = {
  id: string; controller: string; tool: string; raw: string; time: string; target: string; joint: string; result: "OK";
};

export const events: EventRecord[] = [
  {id:"E01",controller:"A",tool:"A17",raw:"08:13:47",time:"08:13:47",target:"A-01",joint:"01",result:"OK"},
  {id:"E02",controller:"A",tool:"A17",raw:"08:13:55",time:"08:13:55",target:"A-02",joint:"02",result:"OK"},
  {id:"E03",controller:"A",tool:"A17",raw:"08:14:05",time:"08:14:05",target:"A-03",joint:"03",result:"OK"},
  {id:"E04",controller:"A",tool:"A17",raw:"08:14:17",time:"08:14:17",target:"A-04",joint:"04",result:"OK"},
  {id:"E05",controller:"B",tool:"B03",raw:"08:14:02",time:"08:14:44",target:"B-01",joint:"04",result:"OK"},
  {id:"E06",controller:"B",tool:"B03",raw:"08:14:11",time:"08:14:53",target:"B-03",joint:"06",result:"OK"},
];
export const caseRecords = {
  "BH-104": {
    id: "BH-104", name: "Controller swap", station: "S07", serial: "BH-DEMO-48-X7",
    date: "18 November 2026", restart: "08:14:27", reviewer: "Mara Sen",
    finding: "E04 and E05 both suggest position 04.",
    evidence: "Fixture Map v2.3 links A-04 to 04. Recovery Map v2.4 links B-01 to the same position. The +42 second offset places E05 after the restart.",
    gap: "Position 05 has no matching completion record.",
    reason: "Both source maps support position 04. Position 05 remains open.",
    sources: ["Controller A Export v1.2", "Controller B Export v1.1", "Station Time Offsets v1.0", "Restart Log v1.0", "Fixture Map v2.3", "Recovery Map v2.4"],
  },
  "BH-118": {
    id: "BH-118", name: "Insufficient evidence", station: "S12", serial: "Suffix 51",
    date: "19 November 2026", restart: null, reviewer: "Mara Sen",
    finding: "Joint identity remains unresolved for E14.",
    evidence: "E14 has local target D-02 and serial suffix 51. The station window overlaps positions 02 and 03, and the post-restart map is missing.",
    gap: "Positions 02 and 03 are both plausible. Request the post-restart station map.",
    reason: "Both candidates fit the station window. The post-restart mapping is needed.",
    sources: ["Controller C Export v1.0", "Controller D Export v1.0", "Restart Log v1.0", "Fixture Map v1.8"],
  },
} as const;
export type CaseId = keyof typeof caseRecords;
export type DecisionAction = "Accept proposed association" | "Dispute proposed association" | "Keep unresolved";
export type Decision = { id: string; time: string; action: DecisionAction; reason: string; reviewer: string; };

export function describeDecision(action?: DecisionAction) {
  return action === "Accept proposed association" ? "Reviewed · 1 open gap"
    : action === "Dispute proposed association" ? "Disputed · open"
    : action === "Keep unresolved" ? "Unresolved · open"
    : "Awaiting review";
}
