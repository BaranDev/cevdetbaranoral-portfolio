import type { ComponentType, HTMLAttributes, ReactNode } from "react";
import { Link } from "react-router-dom";
import CastlePanel from "./castle/CastlePanel";
import VoxelText from "./VoxelText";

/* ── Shared UI primitives used across pages ────────────────── */

interface BtnProps {
  primary?: boolean;
  href?: string;
  to?: string;
  onClick?: () => void;
  className?: string;
  target?: string;
  rel?: string;
  children: ReactNode;
}

/** Polymorphic button: renders Link when `to` is set, anchor when `href` is set, button otherwise. */
export const Btn = ({
  primary = false,
  href,
  to,
  onClick,
  className = "",
  children,
  ...props
}: BtnProps) => {
  const classes = `
    inline-flex items-center justify-center gap-1.5 px-[18px] py-2 cursor-pointer
    text-meta font-semibold arcade-btn
    ${
      primary
        ? "face-red"
        : "face-white"
    }
    ${className}
  `;

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {children}
      </Link>
    );
  }
  if (href) {
    return (
      <a href={href} className={classes} {...props}>
        {children}
      </a>
    );
  }
  return (
    <button onClick={onClick} className={classes} {...props}>
      {children}
    </button>
  );
};

export const Chips = ({ children }: { children: ReactNode }) => (
  <div className="flex flex-wrap gap-x-2 gap-y-2.5 pt-0.5">{children}</div>
);

export const Chip = ({ children }: { children: ReactNode }) => (
  <span className="relative box-voxel [--vx-dy:2px] [--vx-face:var(--color-card-alt)] bg-card-alt text-text px-2 py-[2px] text-label font-medium">
    {children}
  </span>
);

export const Badge = ({ children }: { children: ReactNode }) => (
  <span className="relative box-voxel [--vx-dy:2px] [--vx-face:var(--btn-red)] bg-(--btn-red) text-white px-2 py-[1px] mr-1 text-label font-semibold uppercase tracking-wider whitespace-nowrap">
    {children}
  </span>
);

/* Section title on the castle wall: an icon plus the title as voxel
   lettering (scripts/voxel_text.py, key h-<slug>). */
export const SectionHeading = ({
  icon: Icon,
  slug,
  title,
}: {
  icon: ComponentType<{ size?: number; className?: string }>;
  slug: string;
  title: string;
}) => (
  <CastlePanel className="mt-24 mb-8 mx-2 md:mx-6">
    <div className="bg-card pixel-frame text-center py-3 px-4">
      <h2 className="m-0 flex items-center justify-center gap-2.5 font-heading text-text text-section text-lift [--px:1.5px] md:[--px:2px]">
        <Icon size={22} className="shrink-0" />
        <VoxelText k={`h-${slug}`} text={title} fallback="" className="min-w-0" />
      </h2>
    </div>
  </CastlePanel>
);

export const Card = ({
  children,
  className = "",
  ...props
}: HTMLAttributes<HTMLDivElement>) => (
  <div className={`bg-card shadow-neumorphic ${className}`} {...props}>
    {children}
  </div>
);
