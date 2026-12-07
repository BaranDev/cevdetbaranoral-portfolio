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
    className={`arcade-btn ${face} [--btn-rest:6px] inline-flex items-center gap-1 text-label font-bold px-2.5 py-1.5`}
  >
    {children}
  </a>
);

/* A project as a mini arcade cabinet, top to bottom: backlit marquee
   (title + status), CRT screen (award + metrics as scores), cabinet body
   (description + tech stickers), control deck (link buttons). */
const ProjectCard = ({ project }: { project: Project }) => {
  const hasLinks = project.media?.demo || project.media?.mock_demo || project.repo;
  return (
    <AnimatedItem>
      <article
        className="h-full flex flex-col overflow-hidden bg-card rounded-xl shadow-neumorphic t-molding transition-transform duration-200 hover:-translate-y-1"
        aria-label={project.title}
      >
        <header className="marquee rounded-md px-4 pt-3 pb-4 flex items-start justify-between gap-2">
          <h3 className="font-heading text-text m-0 text-title text-lift">
            {project.title}
          </h3>
          <Badge>{project.status}</Badge>
        </header>

        <div className="crt mx-3 mt-3 px-4 py-3">
          {project.award && (
            <p className="relative m-0 mb-2 text-label font-bold uppercase tracking-wider crt-label flex items-center gap-1.5">
              <Trophy size={12} />
              {project.award}
            </p>
          )}
          <dl className="relative m-0 flex flex-wrap gap-x-5 gap-y-1">
            {project.impact.metrics.map((m) => (
              <div key={m.label} className="flex flex-col-reverse">
                <dt className="text-label uppercase tracking-wider crt-dim">
                  {m.label}
                </dt>
                <dd className="m-0 text-body font-bold phosphor">{m.value}</dd>
              </div>
            ))}
          </dl>
        </div>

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
          <div className="control-deck mt-auto rounded-md px-4 pt-3 pb-4 flex flex-wrap gap-3">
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

const ProjectGrid = ({ children }: { children: ReactNode }) => (
  <div className="grid grid-cols-1 md:grid-cols-[repeat(auto-fit,minmax(320px,1fr))] auto-rows-fr gap-4 mt-4">
    {children}
  </div>
);

const ProjectsSection = ({ projects }: { projects: Project[] }) => {
  const featured = projects.filter((p) => p.priority === "featured");
  const other = projects.filter((p) => p.priority !== "featured");

  return (
    <AnimatedSection id="projects" className="py-8">
      <SectionHeading>
        <FolderGit2 size={22} /> Featured Projects
      </SectionHeading>
      <ProjectGrid>
        {featured.map((p) => (
          <ProjectCard key={p.id} project={p} />
        ))}
      </ProjectGrid>

      {other.length > 0 && (
        <>
          <h3 className="flex items-center justify-center gap-2 font-heading text-secondary text-title mt-8 mb-2 text-center">
            <LayoutGrid size={16} /> More Projects
          </h3>
          <ProjectGrid>
            {other.map((p) => (
              <ProjectCard key={p.id} project={p} />
            ))}
          </ProjectGrid>
        </>
      )}
    </AnimatedSection>
  );
};

export default ProjectsSection;
