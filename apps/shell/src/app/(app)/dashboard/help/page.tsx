import type { Metadata } from "next";
import { HelpSection } from "../../../../components/dashboard/HelpSection";

export const metadata: Metadata = {
  title: "Help & Walkthrough",
  description: "Interactive guide to the wealth allocation and transaction tracking system.",
};

export default function HelpPage() {
  return <HelpSection />;
}
