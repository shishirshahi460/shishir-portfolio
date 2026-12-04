import type { Metadata } from "next";
import { Chip, PageHeader, Section } from "@/components/ui/section";
import { skillCategoryLabels, skillCategoryOrder } from "@/data/defaults";
import { getSkills } from "@/services/content";

export const metadata: Metadata = {
  title: "Skills & Technologies",
  description: "Languages, frameworks, databases, design and marketing skills of Shishir Shahi.",
  alternates: { canonical: "/skills" },
};

export const revalidate = 300;

export default async function SkillsPage() {
  const skills = await getSkills();
  const groups = skillCategoryOrder
    .map((category) => ({
      category,
      items: skills.filter((skill) => skill.category === category),
    }))
    .filter((group) => group.items.length > 0);

  return (
    <>
      <PageHeader
        eyebrow="Skills"
        title="Skills & technologies"
        description="The tools and disciplines I use to design, build and promote digital products."
      />
      <Section>
        <div className="grid gap-5 md:grid-cols-2">
          {groups.map(({ category, items }) => (
            <div key={category} className="rounded-xl border border-border bg-card p-6">
              <h2 className="text-lg font-semibold">{skillCategoryLabels[category]}</h2>
              <ul className="mt-4 flex flex-wrap gap-2">
                {items.map((skill) => (
                  <li key={skill.name}>
                    <Chip>{skill.name}</Chip>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Section>
    </>
  );
}