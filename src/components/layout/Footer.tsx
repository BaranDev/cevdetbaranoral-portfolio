import type { MouseEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Github, Globe, MapPin, Mail } from "lucide-react";
import LinkedinSolid from "../ui/LinkedinSolid";

const SOCIAL_LINKS = [
  { href: "https://github.com/BaranDev", icon: Github, label: "GitHub", face: "face-black" },
  {
    href: "https://linkedin.com/in/cevdetbaranoral",
    icon: LinkedinSolid,
    label: "LinkedIn",
    face: "face-blue",
  },
  { href: "https://cevdetbaran.com", icon: Globe, label: "Website", face: "face-green" },
];

const QUICK_LINKS = [
  { to: "/", label: "Home" },
  { to: "/#projects", label: "Projects" },
  { to: "/#skills", label: "Skills" },
  { to: "/#experience", label: "Experience" },
  { to: "/#contact", label: "Contact" },
];

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const location = useLocation();
  const navigate = useNavigate();

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (!el) return;

    el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleQuickLink = (e: MouseEvent<HTMLAnchorElement>, to: string) => {
    const [path, hash] = to.split("#");
    if (!hash) return;

    e.preventDefault();

    if (location.pathname === "/") {
      scrollToSection(hash);
      return;
    }

    navigate(path || "/");
    setTimeout(() => scrollToSection(hash), 0);
  };

  return (
    <footer className="coin-door t-molding box-voxel [--vx-dy:4px] mt-12 p-8 relative overflow-x-clip">

      <div className="flex flex-wrap gap-8 justify-between max-w-[1200px] mx-auto">
        <div className="flex-1 min-w-[200px] mb-6 md:mb-0">
          <h3 className="font-heading text-title mb-4 text-primary text-lift">Portfolio</h3>
          <p className="text-text/90 leading-relaxed mb-6 max-w-sm">
            A showcase of my skills, projects, and experience as a full-stack
            developer building web, mobile, and AI-powered products.
          </p>

          <div className="flex gap-4 mt-4">
            {SOCIAL_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={link.label}
                className={`arcade-btn arcade-btn-round ${link.face} [--btn-rest:6px] flex items-center justify-center w-9 h-9`}
              >
                <link.icon size={18} />
              </a>
            ))}
          </div>
        </div>

        <div className="flex-1 min-w-[200px] mb-6 md:mb-0">
          <h3 className="font-heading text-title mb-4 text-primary text-lift">
            Quick Links
          </h3>
          <div className="flex flex-col gap-2">
            {QUICK_LINKS.map((link) => (
              <Link
                key={link.label}
                to={link.to}
                onClick={(e) => handleQuickLink(e, link.to)}
                className="text-text hover:text-primary hover:translate-x-1 transition-all duration-200 block py-1"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>

        <div className="flex-1 min-w-[200px]">
          <h3 className="font-heading text-title mb-4 text-primary text-lift">Contact</h3>
          <p className="flex items-center gap-3 mb-3 text-text">
            <MapPin size={16} className="text-primary/80" />
            Famagusta, Cyprus
          </p>

          <a
            href="mailto:contact@cevdetbaran.com"
            className="flex w-fit items-center gap-3 mb-3 text-text hover:text-primary transition-colors duration-200"
          >
            <Mail size={16} className="text-primary/80" />
            contact@cevdetbaran.com
          </a>
        </div>
      </div>

      <div className="my-8 w-full h-[1px] bg-gradient-to-r from-transparent via-text/10 to-transparent" />

      <p className="text-center text-secondary text-meta">
        © {currentYear} Cevdet Baran Oral. All rights reserved.
      </p>
    </footer>
  );
};

export default Footer;
