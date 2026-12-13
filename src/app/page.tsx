import { RecentArticles } from "@/components/journal";
import { LabInvite } from "@/components/lab-invite";
import { ServiceList } from "@/components/service-list";
import { SearchFeature } from "@/components/search-feature";
import { SelectedWork } from "@/components/projects";
import { Hero } from "@/components/hero";
import { NextStep } from "@/components/shared";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta("/", "ClickBoost | Ottawa Web Design, SEO, Apps & AI", "Ottawa web design, SEO, apps and AI for businesses that want qualified leads, not just traffic. See our work or request a review of where your search inquiries go.");

export default function HomePage() {
  return (
    <>
      <Hero />
      <SelectedWork />
      <SearchFeature intake />
      <ServiceList />
      <LabInvite />
      <RecentArticles />
      <NextStep />
    </>
  );
}
