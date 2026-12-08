import type { CSSProperties } from "react";
import { Crt } from "../ui/Crt";
import { Briefcase, MapPin } from "lucide-react";
import { AnimatedSection, AnimatedItem } from "../ui/animation";
import { SectionHeading, Chips, Chip } from "../ui/primitives";
import VoxelLed from "../ui/VoxelLed";
import MapScene, { type SceneName } from "./MapScene";

/* each stop's landmark (scripts/voxel_scenes.py) */
const LANDMARK: Record<string, SceneName> = {
  "ozbul-bilisim": "harbour",
  "emu-it-fullstack": "campus",
  "emu-it-intern": "library",
  "havelsan-intern": "radar",
  "datamilk-contract": "farm",
};
import type { Experience } from "../../types/portfolio";

/* Pixel compass rose for the map's corner */
const Compass = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 9 11"
    shapeRendering="crispEdges"
    className="absolute z-10 top-3 left-[11px] w-[18px] h-[22px] p-[3px] md:left-auto md:right-3 md:w-9 md:h-11 md:p-1 box-content text-(--path-dot) rounded-full bg-(--beach) shadow-[0_0_0_2px_var(--beach-edge)]"
  >
    <text x="4.5" y="2.6" textAnchor="middle" fontSize="3" fill="currentColor" className="font-heading">
      N
    </text>
    <rect x="4" y="3" width="1" height="7" fill="currentColor" opacity="0.45" />
    <rect x="1" y="6" width="7" height="1" fill="currentColor" opacity="0.45" />
    <rect x="4" y="3" width="1" height="3" fill="var(--btn-red)" />
    <rect x="3" y="4" width="3" height="1" fill="var(--btn-red)" />
    <rect x="3.5" y="5.5" width="2" height="2" fill="currentColor" />
  </svg>
);

/* Experience as a retro game overworld: an island on a moving sea, cloud
   shadows drifting over it, a dotted sand path and a level marker per job
   carrying the company logo (red = cleared, yellow + LED = current). Each
   card sits beside its marker; on wide screens the other side shows a
   living landmark of the place (MapScene). */
const ExperienceSection = ({ experience }: { experience: Experience[] }) => (
  <AnimatedSection id="experience" className="py-8">
    <SectionHeading>
      <Briefcase size={22} /> Experience
    </SectionHeading>
    <div className="map-sea mt-4 shadow-neumorphic p-2 md:p-5">
    <div className="map-land relative overflow-hidden px-1 pt-3 pb-3 md:px-6 md:pt-12 md:pb-12">
      <span aria-hidden="true" className="map-cloud top-[18%]" />
      <span aria-hidden="true" className="map-cloud top-[62%] [animation-delay:-38s] [animation-duration:90s]" />
      <Compass />
      <ol className="m-0 p-0 list-none">
        {experience.map((job, i) => {
          const left = i % 2 === 0; // wide screens: card left of the trail
          return (
            <AnimatedItem key={job.id}>
              <li className="grid grid-cols-[46px_1fr] md:grid-cols-[1fr_72px_1fr]">
                {/* trail cell: dashes up to the previous marker and down to the next */}
                <div className="relative flex items-center justify-center md:col-start-2 md:row-start-1">
                  {i > 0 && <span aria-hidden="true" className="map-trail absolute top-0 h-1/2 left-1/2 -translate-x-1/2" />}
                  {i < experience.length - 1 && (
                    <span aria-hidden="true" className="map-trail absolute top-1/2 bottom-0 left-1/2 -translate-x-1/2" />
                  )}
                  <span
                    className="map-node relative z-10 grid place-items-center w-10 h-10 md:w-12 md:h-12"
                    style={{ "--node": job.end ? "var(--btn-red)" : "var(--btn-yellow)" } as CSSProperties}
                  >
                    {job.logo && (
                      <img
                        src={job.logo}
                        alt={`${job.company} logo`}
                        width={26}
                        height={26}
                        className="sprite-idle w-6 h-6 md:w-7 md:h-7 select-none"
                        style={{ animationDelay: `${i * 0.15}s` }}
                        loading="lazy"
                      />
                    )}
                    {!job.end && (
                      <span className="absolute -top-4 -left-1 md:left-auto md:-right-2" title="Current role">
                        <VoxelLed />
                      </span>
                    )}
                  </span>
                </div>

                {LANDMARK[job.id] && (
                  <div
                    className={`hidden lg:flex items-center justify-center py-3 md:row-start-1 ${
                      left ? "md:col-start-3" : "md:col-start-1"
                    }`}
                  >
                    <MapScene name={LANDMARK[job.id]} />
                  </div>
                )}
                <div
                  className={`relative py-3 min-w-0 md:row-start-1 ${
                    left ? "md:col-start-1" : "md:col-start-3"
                  }`}
                >
                  {/* dashed spur from the trail to the card */}
                  <span
                    aria-hidden="true"
                    className={`map-spur absolute top-1/2 -translate-y-1/2 -left-4 w-6 ${
                      left ? "md:left-auto md:-right-4" : ""
                    }`}
                  />
                  <div className="relative px-2 md:px-3 py-2 bg-card shadow-neumorphic">
                    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                      <h3 className="font-heading text-primary m-0 text-title text-lift">
                        {job.company}
                        <span className="font-body text-secondary text-meta"> · {job.title}</span>
                      </h3>
                      {/* dates on a small CRT readout */}
                      <Crt className="px-3 py-0.5 rounded-[6px] text-meta phosphor whitespace-nowrap">
                        {job.duration}
                      </Crt>
                    </div>
                    <p className="m-0 mt-1 flex items-center gap-1 text-label uppercase tracking-wider text-secondary">
                      <MapPin size={12} /> {job.location}
                    </p>
                    <p className="text-body text-text mt-1 mb-1.5 leading-snug">{job.description}</p>
                    <Chips>
                      {job.technologies[0]?.items.map((tech) => (
                        <Chip key={tech}>{tech}</Chip>
                      ))}
                    </Chips>
                  </div>
                </div>
              </li>
            </AnimatedItem>
          );
        })}
      </ol>
    </div>
    </div>
  </AnimatedSection>
);

export default ExperienceSection;
