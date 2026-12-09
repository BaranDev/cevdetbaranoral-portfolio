import { Crt } from "../ui/Crt";
import {
  FolderGit2,
  LayoutGrid,
  Trophy,
  ExternalLink,
  Zap,
  Github,
} from "lucide-react";
import { AnimatedSection, AnimatedItem } from "../ui/animation";
import { SectionHeading, Chips, Chip, Badge } from "../ui/primitives";
import type { Project } from "../../types/portfolio";
import type { ReactNode } from "react";

const ProjectLink = ({
  href,
  face,
  children,
}: {
  href: string;
  face: string; // face-* utility (pushbutton colour)
  children: ReactNode;
}) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    className={`arcade-btn ${face} [--btn-rest:6px] inline-flex items-center gap-1 whitespace-nowrap text-label font-bold px-2 md:px-2.5 py-1.5`}
  >
    {children}
  </a>
);

/* A project as a mini arcade cabinet, top to bottom: backlit marquee
   (title + status), CRT screen (award + metrics as scores), cabinet body
   (description + tech stickers), control deck (link buttons). */
const ProjectCard = ({ project, className }: { project: Project; className?: string }) => {
  const hasLinks = project.media?.demo || project.media?.mock_demo || project.repo;
  return (
    <AnimatedItem className={className}>
      <article
        className="h-full flex flex-col overflow-hidden bg-card shadow-neumorphic transition-transform duration-200 hover:-translate-y-1"
        aria-label={project.title}
      >
        <header className="marquee relative box-voxel mx-2 mt-1 mr-3 px-4 pt-3 pb-4 flex items-start justify-between gap-2">
          <h3 className="font-heading text-text m-0 text-title text-lift">
            {project.title}
          </h3>
          <Badge>{project.status}</Badge>
        </header>

        <Crt className="mx-3 mt-3 px-6 py-3">
          {project.award && (
            <p className="m-0 mb-2 text-label font-bold uppercase tracking-wider crt-label flex items-center gap-1.5">
              <Trophy size={12} />
              {project.award}
            </p>
          )}
          <dl className="m-0 flex flex-wrap gap-x-5 gap-y-1">
            {project.impact.metrics.map((m) => (
              <div key={m.label} className="flex flex-col-reverse">
                <dt className="text-label uppercase tracking-wider crt-dim">
                  {m.label}
                </dt>
                <dd className="m-0 text-body font-bold phosphor">{m.value}</dd>
              </div>
            ))}
          </dl>
        </Crt>

        <div className="px-4 pt-3 pb-3">
          <p className="text-body text-text leading-relaxed m-0 mb-3">
            {project.description}
          </p>
          <Chips>
            {Object.values(project.technologies)
              .flat()
              .slice(0, 5)
              .map((tech) => (
                <Chip key={tech}>{tech}</Chip>
              ))}
          </Chips>
        </div>

        {hasLinks && (
          <div className="control-deck relative box-voxel mx-2 mr-3 mb-1 mt-auto px-2 md:px-4 pt-3 pb-4 flex flex-wrap gap-1.5 md:gap-3">
            {project.media?.demo && (
              <ProjectLink href={project.media.demo} face="face-green">
                <ExternalLink size={12} /> Live Site
              </ProjectLink>
            )}
            {project.media?.mock_demo && (
              <ProjectLink href={project.media.mock_demo} face="face-yellow">
                <Zap size={12} /> Live Board Demo
              </ProjectLink>
            )}
            {project.repo && (
              <ProjectLink href={project.repo} face="face-white">
                <Github size={12} /> Source
              </ProjectLink>
            )}
          </div>
        )}
      </article>
    </AnimatedItem>
  );
};

const GRID = "md:grid md:grid-cols-[repeat(auto-fit,minmax(320px,1fr))] md:auto-rows-fr gap-4 mt-4";

/* phones: one swipeable row (next card peeks in), cards keep their own height */
const RAIL =
  "flex items-start overflow-x-auto snap-x snap-mandatory -mx-3 px-3 scroll-px-3 pt-1 pb-4 [scrollbar-width:none] md:items-stretch md:overflow-visible md:mx-0 md:px-0 md:pt-0 md:pb-0";
const RAIL_ITEM = "w-[85%] shrink-0 snap-start md:w-auto";

const ProjectsSection = ({ projects }: { projects: Project[] }) => {
  const featured = projects.filter((p) => p.priority === "featured");
  const other = projects.filter((p) => p.priority !== "featured");

  return (
    <AnimatedSection id="projects" className="py-8">
      <SectionHeading icon={FolderGit2} slug="projects" title="Featured Projects" />
      <div className={`grid grid-cols-1 ${GRID}`}>
        {featured.map((p) => (
          <ProjectCard key={p.id} project={p} />
        ))}
      </div>

      {other.length > 0 && (
        <>
          <h3 className="flex items-center justify-center gap-2 font-heading text-secondary text-title mt-8 mb-2 text-center">
            <LayoutGrid size={16} /> Other Work
          </h3>
          <p className="md:hidden m-0 text-center text-label uppercase tracking-wider text-secondary">
            Swipe for more →
          </p>
          <div className={`${RAIL} ${GRID}`}>
            {other.map((p) => (
              <ProjectCard key={p.id} project={p} className={RAIL_ITEM} />
            ))}
          </div>
        </>
      )}
    </AnimatedSection>
  );
};

export default ProjectsSection;
