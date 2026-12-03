import type { Metadata } from "next";
import ResumeContent from "./ResumeContent";

export const metadata: Metadata = {
  title: "Resume",
  description: "Resume of Arnold Kevin Desouza, Data Engineer + Analyst in Vancouver, BC.",
  alternates: { canonical: "/resume" },
};

export default function ResumePage() {
  return <ResumeContent />;
}
