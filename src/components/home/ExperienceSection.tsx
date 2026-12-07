import { Briefcase } from "lucide-react";
import { AnimatedSection, AnimatedItem } from "../ui/animation";
import { SectionHeading, Chips, Chip } from "../ui/primitives";
import type { Experience } from "../../types/portfolio";

const ExperienceSection = ({ experience }: { experience: Experience[] }) => (
  <AnimatedSection id="experience" className="py-8">
    <SectionHeading>
      <Briefcase size={22} /> Experience
    </SectionHeading>
    <div className="flex flex-col gap-2 mt-4">
      {experience.map((job, jobIndex) => (
        <AnimatedItem key={job.id}>
          <div className="px-3 py-2 bg-card rounded-xl shadow-neumorphic flex gap-3">
            {job.logo && (
              <img
                src={job.logo}
                alt={`${job.company} logo`}
                width={26}
                height={26}
                className="sprite-idle w-9 h-9 shrink-0 mt-0.5 select-none"
                style={{ animationDelay: `${jobIndex * 0.15}s` }}
                loading="lazy"
              />
            )}
            <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
              <h3 className="font-heading text-primary m-0 text-title text-lift">
                {job.company}
                <span className="font-body text-secondary text-meta">
                  {" "}
                  · {job.title}
                </span>
              </h3>
              {/* dates on a small CRT readout, like a score display */}
              <span className="crt px-2 py-0.5 rounded-[6px] text-meta phosphor whitespace-nowrap">
                <span className="relative">{job.duration}</span>
              </span>
            </div>
            <p className="text-body text-text mt-0.5 mb-1 leading-snug">
              {job.description}
            </p>
            <Chips>
              {job.technologies[0]?.items.map((tech) => (
                <Chip key={tech}>{tech}</Chip>
              ))}
            </Chips>
            </div>
          </div>
        </AnimatedItem>
      ))}
    </div>
  </AnimatedSection>
);

export default ExperienceSection;
