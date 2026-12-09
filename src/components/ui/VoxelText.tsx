import voxelText from "../../data/voxelText.json";
import type { CSSProperties } from "react";

type Key = keyof typeof voxelText;

/* Voxel lettering from scripts/voxel_text.py (public/voxel/text-<key>-<room>.svg,
   one art per theme, picked by the .dark class in CSS). Sized in font pixels: set --px (css px per
   voxel) on a parent. The real text stays for screen readers and search; if
   the data changed and the art was not regenerated, the live text shows
   instead, styled by `fallback`. */
const VoxelText = ({ k, text, fallback, className = "" }: { k: string; text: string; fallback: string; className?: string }) => {
  const art = (voxelText as Record<string, { text: string; w: number; h: number }>)[k as Key];
  if (!art || art.text !== text) return <span className={fallback}>{text}</span>;
  return (
    <>
      <span className="sr-only">{text}</span>
      <span
        aria-hidden
        className={`voxel-text block max-w-full bg-no-repeat bg-size-[100%_100%] ${className}`}
        style={{
          width: `calc(${art.w} * var(--px))`,
          aspectRatio: `${art.w} / ${art.h}`,
          "--vt-light": `url(/voxel/text-${k}-light.svg)`,
          "--vt-dark": `url(/voxel/text-${k}-dark.svg)`,
        } as CSSProperties}
      />
    </>
  );
};

export default VoxelText;
