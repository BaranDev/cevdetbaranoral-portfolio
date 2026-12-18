import type { ReactNode } from "react";
import Header from "./Header";
import Footer from "./Footer";
import TopBar from "./TopBar";
import { CrtFilters } from "../ui/Crt";
import ParallaxBackground from "../ui/ParallaxBackground";

const Layout = ({ children, nav = true }: { children: ReactNode; nav?: boolean }) => {
  return (
    <div className="min-h-screen w-full bg-transparent relative">
      <ParallaxBackground />
      <CrtFilters />

      <div className="relative z-10">
        {nav && <Header />}

        <main className={`min-h-[calc(100vh-80px)] transition-[padding] duration-300 flex flex-col items-center ${nav ? "md:pl-[calc(var(--sidebar-w,220px)+24px)] pb-[96px] md:pb-0" : ""}`}>
          <div className="w-full max-w-[1200px] mx-auto px-4 pb-2">
            <TopBar />
            {children}
          </div>
        </main>

        <div className={`transition-[padding] duration-300 ${nav ? "mb-[92px] md:mb-0 md:pl-[calc(var(--sidebar-w,220px)+24px)]" : ""}`}>
          <Footer />
        </div>
      </div>
    </div>
  );
};

export default Layout;
