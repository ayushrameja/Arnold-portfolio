/** Experience, education, certifications and skills. No dollar figures (see caseStudies.ts). */

export type Role = {
  org: string;
  title: string;
  start: string;
  end: string;
  location: string;
  /** A short line for the timeline. */
  summary: string;
  highlights: string[];
  /** Headline metric for the constellation point. */
  stat?: string;
};

export const EXPERIENCE: Role[] = [
  {
    org: "Coulson Group",
    title: "Analyst",
    start: "May 2026",
    end: "Present",
    location: "Port Alberni, BC",
    summary: "Travel and expense analytics, forecasting and AI-assisted workflows for a corporate aviation operation.",
    stat: "30× faster data retrieval",
    highlights: [
      "Cut data retrieval from 15 minutes to 30 seconds with Model Context Protocol integrations for NetSuite, SAP Concur and Smartsheet; managers adopted the workflow.",
      "Corrected travel-card expense allocations every month by mapping transactions to employees, divisions and departments, preventing G&A miscoding.",
      "Consolidated a full year of company travel spend across SAP Concur, FCM, ERP and direct-bill records for enterprise-wide analysis.",
      "Built Power BI dashboards for airfare spend and refunds with DAX, Power Query and Python.",
      "Prevented duplicate hotel payments by reconciling invoices against approvals and crew schedules.",
      "Strengthened travel-policy monitoring across 5 car-rental providers with name, date and amount matching.",
      "Automated daily refreshable reporting: Concur exports via Power Automate into SharePoint and Power BI.",
      "Building exception-based expense checks to cut month-end review from 3–5 hours to about 15 minutes.",
    ],
  },
  {
    org: "Hampton Inn by Hilton",
    title: "Analyst",
    start: "Jan 2023",
    end: "May 2026",
    location: "Vancouver, BC",
    summary: "Financial controls, billing audits and revenue analytics for a busy downtown hotel.",
    stat: "−25% billing errors",
    highlights: [
      "Reduced billing errors by 25% by auditing financial reports, reconciling client accounts and investigating payment discrepancies.",
      "Automated parts of recurring audits with Python: transaction validation, discrepancy detection and reconciliation reports.",
      "Made executive reporting 10% more efficient by standardising Excel data preparation.",
      "Built Excel and Power BI dashboards for reservation performance, seasonal demand and cost drivers.",
      "Supported a 90% upselling conversion rate through reservation forecasting and booking-trend analysis.",
      "Cut food waste by 30% and improved operating efficiency by 40% with seasonal demand analysis.",
    ],
  },
  {
    org: "Tata Technologies",
    title: "Data Engineer",
    start: "Jun 2021",
    end: "Nov 2022",
    location: "Pune, India",
    summary: "Secure multi-terabyte pipelines and data marts on Azure, Databricks and Snowflake.",
    stat: "99.9% pipeline uptime",
    highlights: [
      "Built secure ingestion and transformation pipelines for multi-terabyte data with Databricks, Snowflake and Azure Data Factory.",
      "Reduced infrastructure costs by 20% by optimising incremental and full-load ETL into Azure Synapse data marts.",
      "Delivered 2 data marts 20% faster for 2,500+ enterprise users.",
      "Standardised 50+ business transformation rules with analysts, SMEs and developers.",
      "Kept pipelines at 99.9% availability through production troubleshooting and on-call support.",
    ],
  },
  {
    org: "L&T Technology Services",
    title: "Software Engineer Intern",
    start: "Apr 2021",
    end: "Jun 2021",
    location: "Mysore, India",
    summary: "Embedded firmware for medical-device microchips, in an agile enterprise team.",
    highlights: ["Contributed to embedded firmware development for medical-device microchips."],
  },
  {
    org: "Edifecs",
    title: "Technical Support Intern",
    start: "Feb 2021",
    end: "Apr 2021",
    location: "Mohali, India",
    summary: "Support for US healthcare data-integration products.",
    highlights: ["Troubleshot US healthcare data-integration solutions for customers."],
  },
];

export const EDUCATION = [
  { school: "Langara College", credential: "Postgraduate Diploma, Data Analytics", years: "2023 – 2024", location: "Vancouver, BC" },
  { school: "Chandigarh Group of Colleges", credential: "B.Tech, Computer Science", years: "2017 – 2021", location: "Chandigarh, India" },
];

export const CERTIFICATIONS = [
  "Microsoft Certified: Azure Data Scientist Associate",
  "Microsoft Certified: Azure Administrator Associate",
  "Microsoft Certified: Azure Data Fundamentals",
  "Microsoft Certified: Azure AI Fundamentals",
  "Microsoft Certified: Azure Fundamentals",
  "Databricks Fundamentals Accreditation",
];

export const SKILLS: { group: string; items: string[] }[] = [
  { group: "Languages", items: ["Python", "SQL", "R", "DAX", "Excel"] },
  { group: "Platforms", items: ["Azure Synapse", "Data Factory", "Databricks", "Snowflake", "Unity Catalog", "SQL Server"] },
  { group: "Engineering", items: ["ETL / ELT", "SSIS", "Data warehousing", "Data modelling", "OLTP / OLAP"] },
  { group: "BI & automation", items: ["Power BI", "Power Query", "Power Automate", "Tableau", "SharePoint", "Smartsheet"] },
  { group: "Forecasting & ML", items: ["SARIMA", "ETS", "Theta", "Gradient boosting", "Regression", "NLP"] },
  { group: "AI", items: ["Model Context Protocol", "Claude", "ChatGPT", "LLM-assisted workflows"] },
];
