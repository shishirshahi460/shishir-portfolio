import type { Metadata } from "next";
import { PageHeader, Section } from "@/components/ui/section";
import { EducationList } from "@/components/website/education-list";
import { getEducation } from "@/services/content";

export const metadata: Metadata = {
  title: "Education",
  description: "Academic background of Shishir Shahi.",
  alternates: { canonical: "/education" },
};

export const revalidate = 300;

export default async function EducationPage() {
  const items = await getEducation();
  return (
    <>
      <PageHeader
        eyebrow="Education"
        title="Academic background"
        description="Grounded in computer science and information technology."
      />
      <Section>
        <EducationList items={items} />
      </Section>
    </>
  );
}