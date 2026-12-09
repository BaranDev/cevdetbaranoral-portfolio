import { Mail } from "lucide-react";
import LinkedinSolid from "../ui/LinkedinSolid";
import { portfolioData } from "../../data/portfolio";
import ThemeToggle from "../ui/ThemeToggle";
import VoxelLed from "../ui/VoxelLed";

const { email, socialLinks } = portfolioData.personal;

/* Floating marquee: the backlit sign on top of an arcade cabinet. Holds the
   call to action: a blinking LED, the pitch, and small lit buttons sized to
   sit inside the marquee. Height comes from --topbar-h so the sticky
   section headings can sit just below it. */
const TopBar = () => (
  <div className="marquee sticky top-3 z-20 mx-auto mt-3 mb-6 md:mb-2 w-[calc(100%-1rem)] md:w-[70%] h-(--topbar-h) pl-4 md:pl-5 pr-3 md:pr-4 flex items-center justify-between gap-2 md:gap-3 box-voxel [--vx-dy:3px]">
    <p className="m-0 flex items-center gap-2.5 min-w-0 text-text">
      <VoxelLed />
      <span className="truncate font-heading text-meta sm:text-title text-lift">
        Got a project<span className="hidden sm:inline"> in mind</span>?
        <span className="hidden lg:inline font-body text-meta text-secondary">
          {" "}
          Let's build it together.
        </span>
      </span>
    </p>
    <div className="flex items-center gap-2.5 shrink-0 -mt-0.5">
      <a
        href={socialLinks.linkedin}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="LinkedIn"
        className="hidden sm:inline-flex arcade-btn arcade-btn-round face-blue [--btn-rest:3px] [--btn-ring:3px] [--btn-rim:0_0_0_1px_color-mix(in_srgb,var(--btn-face),white_32%)] w-6 h-6 items-center justify-center"
      >
        <LinkedinSolid size={11} />
      </a>
      <a
        href={`mailto:${email}`}
        className="arcade-btn face-red [--btn-rest:3px] inline-flex items-center gap-1.5 h-7 px-2.5 text-label font-bold"
      >
        <Mail size={12} /> Let's talk
      </a>
      {/* phones have no sidebar, so the theme switch lives here */}
      <div className="md:hidden ml-2">
        <ThemeToggle collapsed />
      </div>
    </div>
  </div>
);

export default TopBar;
