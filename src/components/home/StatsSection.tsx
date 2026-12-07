import { AnimatedSection } from "../ui/animation";
import type { QuickStats } from "../../types/portfolio";

/* Quick stats as an arcade HI-SCORE board: one CRT screen in a cabinet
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
      <div className="my-4 p-3 bg-card rounded-xl shadow-neumorphic">
        <div className="crt px-4 pt-3 pb-4">
          <p className="relative m-0 mb-2 text-center text-label font-bold tracking-[0.3em] crt-label">
            HI-SCORE
          </p>
          <dl className="relative m-0 grid grid-cols-2 md:grid-cols-4 gap-y-3">
            {stats.map((s) => (
              <div key={s.label} className="flex flex-col-reverse items-center">
                <dt className="text-label uppercase tracking-wider crt-dim">
                  {s.label}
                </dt>
                <dd className="m-0 text-stat font-bold phosphor leading-tight">
                  {s.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </AnimatedSection>
  );
};

export default StatsSection;
