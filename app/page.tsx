import { notFound } from "next/navigation";
import type { Metadata } from "next";

import ProjectView from "@/app/components/Project/ProjectView";
import { getProjects } from "@/lib/projects";

export async function generateMetadata(): Promise<Metadata> {
  const [first] = await getProjects();
  if (!first) return {};
  return {
    title: `${first.title} — stuutzer`,
    description: first.description,
    alternates: { canonical: `/projects/${first.slug}` },
  };
}

export default async function Home() {
  const [first] = await getProjects();
  if (!first) notFound();
  return <ProjectView project={first} />;
}
