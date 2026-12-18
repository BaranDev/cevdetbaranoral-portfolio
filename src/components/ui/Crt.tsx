import type { ReactNode } from "react";

export const Crt = ({
  className = "",
  flat = false,
  children,
}: {
  className?: string;
  flat?: boolean;
  children: ReactNode;
}) => (
  <div className={`crt ${className}`}>
    <div className={flat ? "relative" : "crt-fisheye"}>{children}</div>
  </div>
);

export const CrtFilters = () => (
  <svg width="0" height="0" aria-hidden="true" className="absolute">
    <filter
      id="crt-fisheye"
      x="0"
      y="0"
      width="1"
      height="1"
      primitiveUnits="objectBoundingBox"
      colorInterpolationFilters="sRGB"
    >
      <feImage href="/crt-fisheye.png" x="0" y="0" width="1" height="1" preserveAspectRatio="none" result="map" />
      <feDisplacementMap in="SourceGraphic" in2="map" scale="0.04" xChannelSelector="R" yChannelSelector="G" />
    </filter>
  </svg>
);
