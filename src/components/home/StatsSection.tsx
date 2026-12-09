import { Crt } from "../ui/Crt";
import { AnimatedSection } from "../ui/animation";
import type { QuickStats } from "../../types/portfolio";

/* Quick stats on a CRT score board: one screen in a cabinet
   bezel, red labels over glowing amber numbers. */
const StatsSection = ({ quickStats }: { quickStats: QuickStats }) => {
  const stats = [
    { value: `${quickStats.yearsExperience}+`, label: "Years Exp." },
    { value: `${quickStats.projectsCompleted}+`, label: "Repos" },
    { value: quickStats.degreesEarned, label: "Degrees" },
    { value: quickStats.hackathonAwards, label: "Awards" },
  ];

  return (
    <AnimatedSection id="stats">
      <div className="my-4 p-3 bg-card shadow-neumorphic">
        <Crt flat className="px-6 md:px-8 pt-3 pb-4">
          <p className="m-0 mb-2 text-center text-meta font-bold tracking-[0.15em] uppercase crt-label">
            At a Glance
          </p>
          <dl className="m-0 grid grid-cols-2 md:grid-cols-4 gap-y-3">
            {stats.map((s) => (
              <div key={s.label} className="flex flex-col-reverse items-center">
                <dt className="text-meta uppercase tracking-wider crt-dim">
                  {s.label}
                </dt>
                <dd className="m-0 text-stat md:text-[2rem] font-bold phosphor leading-tight">
                  {s.value}
                </dd>
              </div>
            ))}
          </dl>
        </Crt>
      </div>
    </AnimatedSection>
  );
};

export default StatsSection;
