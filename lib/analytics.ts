type SiteEvent = "demo_opened" | "demo_source_opened" | "demo_decision_recorded" | "demo_export_started" | "pilot_form_started" | "form_preview_completed";

export function track(event: SiteEvent, surface: "home" | "demo" | "pilot" | "contact" | "guided-demo") {
  window.dispatchEvent(new CustomEvent("bolthandoff:analytics", {
    detail: { event, surface, simulated: true },
  }));
}
