import { useState, useEffect, useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Home,
  Briefcase,
  FolderGit2,
  Zap,
  GraduationCap,
  Mail,
  Download,
  Menu,
  X,
  type LucideIcon,
} from "lucide-react";
import ThemeToggle from "../ui/ThemeToggle";
import CVDownloadModal from "../ui/CVDownloadModal";

interface NavSection {
  id: string;
  label: string;
  icon: LucideIcon;
}

const NAV_SECTIONS: NavSection[] = [
  { id: "home", label: "Home", icon: Home },
  { id: "experience", label: "Experience", icon: Briefcase },
  { id: "projects", label: "Projects", icon: FolderGit2 },
  { id: "skills", label: "Skills", icon: Zap },
  { id: "education", label: "Education", icon: GraduationCap },
  { id: "contact", label: "Contact", icon: Mail },
];

const KeyLed = ({ on }: { on: boolean }) => (
  <span
    aria-hidden="true"
    className="w-1.5 h-1.5 rounded-full shrink-0"
    style={{
      background: on ? "#45e36b" : "#1d4a2a",
      boxShadow: on ? "0 0 6px #45e36b, inset 0 -1px 0 rgb(0 0 0 / 0.3)" : "inset 0 1px 1px rgb(0 0 0 / 0.6)",
    }}
  />
);

const Header = () => {
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    document.documentElement.style.setProperty(
      "--sidebar-w",
      collapsed ? "64px" : "220px",
    );
  }, [collapsed]);
  const [activeSection, setActiveSection] = useState("home");
  const [moreOpen, setMoreOpen] = useState(false);
  const [showCVModal, setShowCVModal] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const isHome = location.pathname === "/";

  useEffect(() => {
    if (!isHome) return;
    const ids = NAV_SECTIONS.map((s) => s.id);
    const observers: IntersectionObserver[] = [];
    const handleIntersect = (entries: IntersectionObserverEntry[]) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setActiveSection(entry.target.id);
      });
    };
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        const obs = new IntersectionObserver(handleIntersect, {
          rootMargin: "-30% 0px -60% 0px",
        });
        obs.observe(el);
        observers.push(obs);
      }
    });
    return () => observers.forEach((o) => o.disconnect());
  }, [isHome]);

  const handleNav = useCallback(
    (id: string) => {
      if (!isHome) {
        navigate("/");
        setTimeout(() => {
          requestAnimationFrame(() => {
            document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
          });
        }, 50);
      } else {
        requestAnimationFrame(() => {
          document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
        });
      }
      setMoreOpen(false);
    },
    [isHome, navigate],
  );

  const mobilePrimary = NAV_SECTIONS.slice(0, 4);
  const mobileSecondary = NAV_SECTIONS.slice(4);

  const navItemClasses = `
    key flex items-center cursor-pointer w-full text-label font-bold whitespace-nowrap
    ${collapsed ? "flex-col justify-center gap-1 px-0 h-[46px]" : "px-3 gap-3 h-[42px]"}
  `;

  const mobileKey =
    "key flex-1 min-w-0 h-[54px] flex flex-col items-center justify-center gap-1 px-0 cursor-pointer normal-case tracking-normal font-semibold";

  return (
    <>
      <nav
        className={`
          hidden md:flex fixed top-3 left-3 bottom-3 flex-col bg-card shadow-neumorphic z-[100] transition-[width] duration-300 overflow-hidden
          ${collapsed ? "w-[64px]" : "w-[220px]"}
        `}
      >
        <div
          className={`p-4 pb-2 flex items-center gap-2 ${collapsed ? "justify-center" : "justify-end"}`}
        >
          <button
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!collapsed}
            className="group w-7 h-7 shrink-0 flex items-center justify-center cursor-pointer text-secondary hover:text-accent transition-colors duration-100"
          >
            <svg
              viewBox="0 0 4 7"
              width="8"
              height="14"
              aria-hidden
              shapeRendering="crispEdges"
              className={`fill-current transition-[translate] duration-150 ease-[steps(2,end)] ${
                collapsed
                  ? "group-hover:translate-x-0.5"
                  : "-scale-x-100 group-hover:-translate-x-0.5"
              }`}
            >
              <rect x="0" y="0" width="1" height="7" />
              <rect x="1" y="1" width="1" height="5" />
              <rect x="2" y="2" width="1" height="3" />
              <rect x="3" y="3" width="1" height="1" />
            </svg>
          </button>
        </div>

        <div className={`flex-1 pb-4 overflow-y-auto overflow-x-hidden scrollbar-thin ${collapsed ? "px-1 pt-3" : "p-3"}`}>
          <div className={`key-stack mt-1 mb-3 rounded-md ${collapsed ? "" : "mx-1"}`}>
          {NAV_SECTIONS.map((s) => {
            const isActive = isHome && activeSection === s.id;
            return (
              <button
                key={s.id}
                className={navItemClasses}
                aria-current={isActive || undefined}
                onClick={() => handleNav(s.id)}
                title={collapsed ? s.label : ""}
              >
                <s.icon size={18} className="shrink-0" />
                <span
                  className={`transition-opacity duration-200 ${collapsed ? "opacity-0 w-0 h-0 overflow-hidden" : "opacity-100"}`}
                >
                  {s.label}
                </span>
                <span
                  aria-hidden="true"
                  className={`rounded-full shrink-0 ${collapsed ? "order-first w-1.5 h-1.5" : "ml-auto w-2 h-2"}`}
                  style={{
                    background: isActive ? "#45e36b" : "#1d4a2a",
                    boxShadow: isActive
                      ? "0 0 6px #45e36b, inset 0 -1px 0 rgb(0 0 0 / 0.3)"
                      : "inset 0 1px 1px rgb(0 0 0 / 0.6)",
                  }}
                />
              </button>
            );
          })}
          </div>
        </div>

        <div className="p-2 flex flex-col gap-1">
          <div
            className={`my-1.5 border-t border-primary/10 ${collapsed ? "mx-2" : "mx-3"}`}
          />
          <div
            className="flex items-center justify-center px-2 pb-3 pt-1"
          >
            <ThemeToggle collapsed={collapsed} />
          </div>
        </div>
      </nav>

      <nav className="md:hidden fixed left-2 right-2 bottom-[calc(14px+env(safe-area-inset-bottom))] z-[100] key-stack key-row rounded-md">
        {mobilePrimary.map((s) => {
          const isActive = isHome && activeSection === s.id;
          return (
            <button
              key={s.id}
              aria-current={isActive || undefined}
              className={mobileKey}
              onClick={() => handleNav(s.id)}
            >
              <KeyLed on={isActive} />
              <s.icon size={17} />
              <span className="text-label leading-none">{s.label}</span>
            </button>
          );
        })}
        <button
          aria-current={moreOpen || undefined}
          aria-expanded={moreOpen}
          className={mobileKey}
          onClick={() => setMoreOpen((o) => !o)}
        >
          <KeyLed on={moreOpen} />
          {moreOpen ? <X size={17} /> : <Menu size={17} />}
          <span className="text-label leading-none">More</span>
        </button>
      </nav>

      {moreOpen && (
        <div className="fixed bottom-[calc(84px+env(safe-area-inset-bottom))] left-2 right-2 bg-card shadow-neumorphic p-3 z-[101] flex flex-wrap gap-2 justify-center pb-[calc(12px+env(safe-area-inset-bottom))]">
          {mobileSecondary.map((s) => {
            const isActive = isHome && activeSection === s.id;
            return (
              <button
                key={s.id}
                className={`
                  arcade-btn [--btn-rest:6px] flex items-center gap-2 px-4 py-2.5 text-meta cursor-pointer
                  ${
                    isActive
                      ? "face-red"
                      : "face-blue"
                  }
                `}
                onClick={() => handleNav(s.id)}
              >
                <s.icon size={16} />
                {s.label}
              </button>
            );
          })}
          <button
            onClick={() => {
              setMoreOpen(false);
              setShowCVModal(true);
            }}
            className="arcade-btn face-yellow [--btn-rest:6px] flex items-center gap-2 px-4 py-2.5 text-meta cursor-pointer"
          >
            <Download size={16} /> CV
          </button>
        </div>
      )}

      <CVDownloadModal
        isOpen={showCVModal}
        onClose={() => setShowCVModal(false)}
      />

    </>
  );
};

export default Header;
