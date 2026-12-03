/**
 * Case studies. Privacy rules (agreed with Arnold):
 * - No real dollar figures, people's or travellers' names, aircraft IDs, invoice or guest details,
 *   or specific hotels and vendors. Outcomes are percentages or plain descriptions.
 * - Coulson Group may be named as the employer.
 * - Charts on the site are recreated with seeded sample data and labelled as illustrative.
 */

export type ChartKind = "calendar-heatmap" | "variance-waterfall" | "exception-bars" | "decomposition-tree" | "retrieval-race";

export type CaseStudy = {
  slug: string;
  index: string;
  title: string;
  /** One line under the title. */
  tagline: string;
  org: string;
  role: string;
  year: string;
  /** The headline outcome, shown big. Never a dollar figure. */
  outcome: { value: string; label: string };
  context: string;
  approach: { title: string; body: string }[];
  delivers: string[];
  tools: string[];
  chart: ChartKind;
  /** Short caption under the recreated chart. */
  chartCaption: string;
};

export const CASE_STUDIES: CaseStudy[] = [
  {
    slug: "crew-scheduling-analytics",
    index: "01",
    title: "Crew Scheduling Analytics",
    tagline: "Where crews are, what they're doing and when they travel, in one interactive page.",
    org: "Coulson Group",
    role: "Analyst",
    year: "2026",
    outcome: { value: "1 page", label: "replaces several schedule sheets with mismatched codes" },
    context:
      "Crew activity lived across several schedule sheets with inconsistent status codes and formats. There was no single place to see travel load, utilisation by activity type, upcoming demand, or who was carrying the heaviest schedule.",
    approach: [
      {
        title: "Normalised the data",
        body: "Consolidated the schedule sheets into one model where each record is a single person on a single day.",
      },
      {
        title: "Built a taxonomy",
        body: "Mapped free-form status codes to a consistent set of activities (travel, on-shift, standby, maintenance, training, time off, contract) using each sheet's own legend, and documented the codes that fell outside any legend.",
      },
      {
        title: "Counted people, not rows",
        body: "De-duplicated by person, so crew assigned to several aircraft are never double-counted.",
      },
    ],
    delivers: [
      "KPI cards: scheduled person-days, people involved, busiest month, next-30-day load and an airfare-exposure estimate driven by an adjustable fare input.",
      "A year-at-a-glance calendar heatmap, a radial status wheel by month, a team-to-fleet-to-activity flow, a weekly streamgraph by fleet, a top-crew ranking and a weekday-rhythm chart.",
      "A searchable lookup log down to the individual scheduled day.",
      "Cross-filtering everywhere: pick a fleet, month, bar or name and the whole page re-filters.",
    ],
    tools: ["D3.js", "Data modelling", "Taxonomy design", "Self-serve analytics UX"],
    chart: "calendar-heatmap",
    chartCaption: "Travel days per day across a year, darker is busier.",
  },
  {
    slug: "airfare-variance-forecast",
    index: "02",
    title: "Airfare Variance & Forward Forecast",
    tagline: "Why airfare missed the forecast each month, and what next year looks like.",
    org: "Coulson Group",
    role: "Analyst",
    year: "2026",
    outcome: { value: "4 drivers", label: "explain every month's gap between forecast and actual" },
    context:
      "Airfare spend regularly drifted from a forecast built on crew schedules. Finance needed a defensible explanation of the gap each month and a credible forward view for annual planning.",
    approach: [
      {
        title: "Forecast vs. actual",
        body: "Built a bottom-up forecast from crew travel days priced at an average-fare assumption, then reconciled it to expense-system actuals across every approval status.",
      },
      {
        title: "Variance bridge",
        body: "Split each month's gap into ticket volume, fare level, ancillary fees and refunds, so every part of the gap has a cause.",
      },
      {
        title: "Traveller segmentation",
        body: "Matched names between the forecast and the airfare data to separate forecast travellers, unforecast travellers on a schedule, travellers on no schedule and group bookings.",
      },
      {
        title: "Timing and seasonality",
        body: "Reconciled purchase date against travel date, estimated spend actually flown in a month, and checked fare bands by month to rule out seasonality.",
      },
      {
        title: "Validated forecasting",
        body: "Compared SARIMA, gradient boosting and growth models, chose per horizon (month, quarter, year), and backtested each for error and bias with explicit uncertainty ranges.",
      },
    ],
    delivers: [
      "A waterfall bridge from forecast to actual for any month.",
      "What each forecasting method would have predicted, against what happened.",
      "Average ticket by month and the shift in fare-band mix.",
      "A next-year outlook with a range, plus quarter-level projections.",
      "Transaction-level detail behind each month, tagged by traveller group.",
    ],
    tools: ["D3.js", "SARIMA", "Gradient boosting", "Backtesting", "Entity matching", "Python"],
    chart: "variance-waterfall",
    chartCaption: "Forecast to actual for one month, bridged by the four drivers.",
  },
  {
    slug: "hotel-invoice-reconciliation",
    index: "03",
    title: "Hotel Invoice Reconciliation",
    tagline: "Flagging hotel stays nobody can confirm, before they get paid.",
    org: "Coulson Group",
    role: "Analyst",
    year: "2026",
    outcome: { value: "Pre-payment", label: "review of every stay missing from the crew schedule" },
    context:
      "Hotel invoices included stays with no matching crew-schedule record. That is a financial-control and cost-leakage risk, and it was hard to size or investigate at scale.",
    approach: [
      {
        title: "Scoped the data",
        body: "Worked from the reconciliation sheet, one traveller per invoice line, and excluded rows reviewers had already flagged.",
      },
      {
        title: "Date-overlap logic",
        body: "A stay counts for a date range if any part of it falls inside the range, so partial stays are never missed.",
      },
      {
        title: "Transparent maths",
        body: "Every figure is computed in the page for the selected dates, so finance can re-check each number.",
      },
    ],
    delivers: [
      "Headline KPIs: stay lines, spend, room nights and invoices affected, each shown as a share of the total.",
      "Unconfirmed spend by hotel and by the crew schedule each traveller should have appeared on.",
      "A detail table down to the source row.",
      "A plain-language \"how this is counted\" section for auditors.",
    ],
    tools: ["D3.js", "Reconciliation logic", "Exception detection", "Audit documentation"],
    chart: "exception-bars",
    chartCaption: "Share of each property's stay lines with no schedule match.",
  },
  {
    slug: "travel-spend-power-bi",
    index: "04",
    title: "Travel-Spend Reporting Suite",
    tagline: "Airfare, car rental and accommodation compliance in one Power BI suite.",
    org: "Coulson Group",
    role: "Analyst",
    year: "2026",
    outcome: { value: "3 categories", label: "of travel spend reconciled between booking and expense systems" },
    context:
      "Travel spend was split across separate booking and expense systems with no single compliance view. These reports reconcile the two and show where spend is off-policy, off-account or unmatched to a booking, by vendor, division, route, property and traveller.",
    approach: [
      {
        title: "Airline spend and compliance",
        body: "A spend-split decomposition tree, average vs. median fare trend, spend by airline, an airline-by-division matrix, plus advance-purchase and route pages.",
      },
      {
        title: "Car-rental compliance",
        body: "Off-account leakage, matched vs. unmatched spend by provider, the monthly compliance trend and the reasons for non-compliance.",
      },
      {
        title: "Accommodation spend",
        body: "Card vs. direct-billed split, spend by entity, and the top properties and divisions.",
      },
      {
        title: "Always fresh",
        body: "Scheduled expense exports flow through Power Automate into SharePoint, so every report refreshes daily.",
      },
    ],
    delivers: [
      "One compliance view across the booking and expense systems.",
      "Decomposition trees that let finance drill from total spend to a single traveller.",
      "A custom corporate theme shared across every report.",
    ],
    tools: ["Power BI", "DAX", "Power Query", "Power Automate", "SharePoint", "SAP Concur"],
    chart: "decomposition-tree",
    chartCaption: "Total spend split by category, then by compliance status.",
  },
  {
    slug: "ai-assisted-data-retrieval",
    index: "05",
    title: "AI-Assisted Data Retrieval",
    tagline: "Asking the finance systems questions in plain English.",
    org: "Coulson Group",
    role: "Analyst",
    year: "2026",
    outcome: { value: "30×", label: "faster data retrieval: 15 minutes down to 30 seconds" },
    context:
      "Answering a routine question about spend or approvals meant logging into several systems, exporting reports and stitching them together by hand, about 15 minutes each time.",
    approach: [
      {
        title: "MCP integrations",
        body: "Connected NetSuite, SAP Concur and Smartsheet to an AI assistant through Model Context Protocol servers, so one question can reach all three.",
      },
      {
        title: "Guard-rails",
        body: "Read-only access scoped to the data each manager already sees, so the assistant answers questions rather than changing records.",
      },
      {
        title: "Adoption",
        body: "Rolled the workflow out to managers, who now use it for day-to-day lookups.",
      },
    ],
    delivers: [
      "Answers in about 30 seconds instead of about 15 minutes.",
      "One plain-English question instead of three systems and a spreadsheet.",
      "An AI-assisted workflow managers adopted for daily use.",
    ],
    tools: ["Model Context Protocol", "Claude", "NetSuite", "SAP Concur", "Smartsheet"],
    chart: "retrieval-race",
    chartCaption: "Time to answer one question, before and after.",
  },
];

export function getCaseStudy(slug: string) {
  return CASE_STUDIES.find((c) => c.slug === slug);
}
