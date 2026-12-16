import { createRoot } from "react-dom/client";
import { Globe, MapPin } from "lucide-react";
import "../../src/index.css";
import CastlePanel from "../../src/components/ui/castle/CastlePanel";
import VoxelText from "../../src/components/ui/VoxelText";
import data from "../../src/data/portfolioData.json";

const p = data.personal;

// 1200x630 share card: the hero, cut down to what reads at thumbnail size
createRoot(document.getElementById("root")!).render(
  <div
    className="relative w-[1200px] h-[630px] overflow-hidden px-[56px] pt-[92px]"
    style={{ background: "var(--color-background) var(--floor)", backgroundSize: "var(--floor-size)" }}
  >
    <CastlePanel>
      <div className="relative isolate bg-card pixel-frame overflow-hidden h-[494px] pl-12 pr-[380px] pt-10">
        <div aria-hidden className="absolute -z-10 right-[60px] bottom-0 w-[340px] h-[340px] rounded-full bg-primary/25 blur-3xl" />
        <div aria-hidden className="absolute -z-10 right-[30px] bottom-[150px] w-[180px] h-[180px] rounded-full bg-glow/20 blur-2xl" />

        <p className="flex items-center gap-2 text-[22px] text-secondary m-0 mb-5">
          <MapPin size={22} className="shrink-0" />
          {p.location}
        </p>
        <div className="[--px:5px] mb-4">
          <VoxelText k="name" text={p.name} fallback="" />
        </div>
        <div className="[--px:3.5px] mb-8">
          <VoxelText k="title" text={p.title} fallback="" />
        </div>
        <p className="m-0 text-accent text-[28px] leading-snug">SaaS platforms · Mobile apps · AI products</p>
        <p className="m-0 mt-2 text-text text-[28px] leading-snug">Teknofest 2024 finalist · top 2%</p>

        {/* lowercase: Pixelify's capital C reads as O at thumbnail size */}
        <span
          className="arcade-btn face-red absolute left-12 bottom-10 inline-flex items-center gap-2 px-5 py-2.5 text-[24px] font-semibold"
          style={{ textTransform: "none" }}
        >
          <Globe size={22} /> cevdetbaran.com
        </span>

        <img
          className="absolute -z-10 right-6 bottom-0 h-[470px] w-auto max-w-none"
          src={p.portraitImage}
          alt=""
        />
      </div>
    </CastlePanel>
  </div>,
);
