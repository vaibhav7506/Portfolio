"use client";

import { projects } from "@/lib/projects";
import { ProjectCard } from "../projects/ProjectCard";
import { SectionHeader } from "../ui/SectionHeader";

export function ProjectsSection() {
  const featuredProjects = projects
    .filter((p) => p.featured)
    .sort((a, b) => a.order - b.order);
  const remainingProjects = projects
    .filter((p) => !p.featured)
    .sort((a, b) => a.order - b.order);

  return (
    <section
      id="work"
      className="w-full max-w-7xl mx-auto px-6 py-16 md:py-24 border-t border-border/50 scroll-mt-[56px]"
    >
      <SectionHeader
        eyebrow="PROJECTS"
        title="AI tools & full-stack applications"
        description="Governed incident response, reviewable code migrations, observable AI loops, endpoint security checks, and queued workflows. Each case study includes implementation evidence, current scope, and limitations."
      />

      {/* Featured Projects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {featuredProjects.map((project) => (
          <ProjectCard key={project.slug} project={project} />
        ))}
      </div>

      {/* Remaining Projects Section */}
      {remainingProjects.length > 0 && (
        <div className="mt-16">
          <div className="border-b border-border/50 pb-3 mb-8">
            <h3 className="font-mono text-xs font-bold text-text-2 tracking-wider uppercase">
              Other Systems & Utilities
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {remainingProjects.map((project) => (
              <ProjectCard key={project.slug} project={project} />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
