import { notFound } from "next/navigation";
import type { Metadata } from "next";

import { getProjects, projectHref } from "@/lib/projects";

// Static export can't send HTTP redirects, so "/" meta-refreshes to the latest project's URL
async function latestHref() {
  const [first] = await getProjects();
  if (!first) notFound();
  return projectHref(first);
}

export async function generateMetadata(): Promise<Metadata> {
  return { alternates: { canonical: await latestHref() } };
}

export default async function Home() {
  const href = await latestHref();
  return (
    <>
      <meta httpEquiv="refresh" content={`0;url=${href}`} />
      <a href={href}>Continue to latest project</a>
    </>
  );
}
