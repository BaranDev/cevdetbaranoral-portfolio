import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import { Link } from "react-router-dom";
import CastlePanel from "./castle/CastlePanel";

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
  <div className="flex flex-wrap gap-1">{children}</div>
);

export const Chip = ({ children }: { children: ReactNode }) => (
  <span className="bg-card-alt text-text px-2 py-[2px] rounded-[4px] text-label font-medium shadow-[inset_0_-1px_0_var(--lo),inset_0_1px_0_var(--hi)]">
    {children}
  </span>
);

export const Badge = ({ children }: { children: ReactNode }) => (
  <span className="bg-(--btn-red) text-white rounded-[4px] px-2 py-[1px] text-label font-semibold uppercase tracking-wider whitespace-nowrap shadow-[inset_0_1px_0_rgb(255_255_255/0.3),inset_0_-1px_0_rgb(0_0_0/0.25)]">
    {children}
  </span>
);

export const SectionHeading = ({
  children,
  style,
}: {
  children: ReactNode;
  style?: CSSProperties;
}) => (
  <CastlePanel className="sticky-heading sticky top-[calc(var(--topbar-h)+32px)] z-10 mt-24 mb-8 mx-2 md:mx-6">
    {/* when stuck: hide page content showing through the battlement gaps */}
    <div aria-hidden="true" className="sticky-fill absolute inset-x-0 bottom-full h-5 -z-10 bg-background" />
    <div
      className="bg-card pixel-frame text-center py-2.5 px-4"
      style={style}
    >
      <h2 className="flex items-center justify-center gap-2.5 font-heading text-text text-section text-lift">
        {children}
      </h2>
    </div>
  </CastlePanel>
);

export const Card = ({
  children,
  className = "",
  ...props
}: HTMLAttributes<HTMLDivElement>) => (
  <div className={`bg-card rounded-xl shadow-neumorphic ${className}`} {...props}>
    {children}
  </div>
);
