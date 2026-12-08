import {
  Mail,
  MapPin,
  Globe,
  Github,
  type LucideIcon,
} from "lucide-react";
import type { ComponentType, ReactNode } from "react";
import LinkedinSolid from "../ui/LinkedinSolid";
import { AnimatedSection, AnimatedItem } from "../ui/animation";
import { SectionHeading, Btn } from "../ui/primitives";
import CVDownloadButton from "../ui/CVDownloadButton";
import type { Personal } from "../../types/portfolio";

const ContactItem = ({
  icon: Icon,
  label,
  children,
}: {
  icon: LucideIcon;
  label: string;
  children: ReactNode;
}) => (
  <div className="flex items-center gap-3">
    <div className="w-9 h-9 shrink-0 flex items-center justify-center bg-primary/15 rounded-full text-primary">
      <Icon size={16} />
    </div>
    <div className="min-w-0">
      <div className="text-label text-secondary">{label}</div>
      <div className="font-medium text-body [overflow-wrap:anywhere]">{children}</div>
    </div>
  </div>
);

/* each social link keeps one pushbutton colour across the site */
const SOCIAL_FACE: Record<string, string> = {
  GitHub: "face-black",
  LinkedIn: "face-blue",
  Website: "face-green",
};

const SocialButton = ({
  href,
  label,
  icon: Icon,
}: {
  href: string;
  label: string;
  icon: ComponentType<{ size?: number }>;
}) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    aria-label={label}
    className={`arcade-btn arcade-btn-round ${SOCIAL_FACE[label]} [--btn-rest:6px] w-10 h-10 p-0 flex items-center justify-center`}
  >
    <Icon size={18} />
  </a>
);

const ContactSection = ({ personal }: { personal: Personal }) => (
  <AnimatedSection id="contact" className="py-8 md:py-12">
    <SectionHeading>
      <Mail size={22} /> Let's Connect
    </SectionHeading>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-8 mt-4">
      <AnimatedItem>
        <div className="h-full p-5 md:p-8 bg-card shadow-neumorphic">
          <div className="flex flex-col gap-4">
            <ContactItem icon={Mail} label="Email">
              {personal.email}
            </ContactItem>
            <ContactItem icon={MapPin} label="Location">
              {personal.location}
            </ContactItem>
            <ContactItem icon={Globe} label="Languages">
              Turkish (Native) · English (C2)
            </ContactItem>
          </div>
          <div className="flex gap-5 mt-6">
            <SocialButton
              href={personal.socialLinks.github}
              label="GitHub"
              icon={Github}
            />
            <SocialButton
              href={personal.socialLinks.linkedin}
              label="LinkedIn"
              icon={LinkedinSolid}
            />
          </div>
        </div>
      </AnimatedItem>
      <AnimatedItem>
        <div className="h-full p-5 md:p-8 bg-card shadow-neumorphic text-center flex flex-col items-center justify-center gap-6">
          <h3 className="font-heading text-primary m-0 text-title text-lift">
            Ready to Build Together?
          </h3>
          <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto justify-center">
            <Btn
              primary
              href={`mailto:${personal.email}`}
              className="w-full sm:w-auto"
            >
              <Mail size={15} /> Send Email
            </Btn>
            <CVDownloadButton className="w-full sm:w-auto" />
          </div>
        </div>
      </AnimatedItem>
    </div>
  </AnimatedSection>
);

export default ContactSection;
