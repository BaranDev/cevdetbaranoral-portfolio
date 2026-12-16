import type { CSSProperties } from "react";
import voxelText from "../../data/voxelText.json";

type Art = { text: string; w: number; h: number; font: string; size: number; weight: number; ls: number };

/* Voxel lettering from scripts/voxel_text.py (public/voxel/text-<key>-<room>.svg,
   one art per theme, picked by the .dark class in CSS). Sized in font pixels:
   set --px (css px per voxel) on a parent. The element holds the real text,
   transparent, in the font and size the art was rasterised from, so search,
   find-in-page, copy and translation all read it where the art stands. If the
   data changed and the art was not regenerated, the live text shows instead,
   styled by `fallback`. */
const VoxelText = ({ k, text, fallback, className = "" }: { k: string; text: string; fallback: string; className?: string }) => {
  const art = (voxelText as Record<string, Art>)[k];
  if (!art || art.text !== text) return <span className={fallback}>{text}</span>;
  return (
    <span
      className={`voxel-text block max-w-full overflow-clip whitespace-nowrap leading-none text-transparent bg-no-repeat bg-size-[100%_100%] ${art.font === "heading" ? "font-heading" : "font-body"} ${className}`}
      style={{
        width: `calc(${art.w} * var(--px))`,
        aspectRatio: `${art.w} / ${art.h}`,
        fontSize: `calc(${art.size} * var(--px))`,
        fontWeight: art.weight,
        letterSpacing: `calc(${art.ls} * var(--px))`,
        "--vt-light": `url(/voxel/text-${k}-light.svg)`,
        "--vt-dark": `url(/voxel/text-${k}-dark.svg)`,
      } as CSSProperties}
    >
      {text}
    </span>
  );
};

export default VoxelText;
