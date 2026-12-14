import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CoverImage from "@/components/coverImage";
import ProjectBlocks from "@/components/projectBlocks";
import { getProject, getProjects, getSiteSettings } from "@/sanity/queries";
import { pageMetadata } from "@/metadata";

export const dynamicParams = false;

export async function generateStaticParams() {
  const projects = await getProjects();
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const [project, settings] = await Promise.all([getProject(slug), getSiteSettings()]);
  const name = settings?.name ?? "Anna Pazyuk";
  return pageMetadata({
    title: `${name} | ${project?.title ?? ""}`,
    description: project?.seoDescription ?? project?.description,
    path: `/projects/${slug}/`,
    image: project?.cover,
    siteName: name,
  });
}

export default async function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) notFound();

  return (
    <div className="max-w-screen-xl pt-24 sm:pb-24 px-6 mx-auto text-sm sm:text-base">
      <CoverImage project={project} variant="page" />
      <ProjectBlocks blocks={project.blocks ?? []} />
    </div>
  );
}
