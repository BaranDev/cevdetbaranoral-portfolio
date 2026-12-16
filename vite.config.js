import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react(), tailwindcss()],
  build: {
    // hashed bundles live apart from public/assets so _headers can cache them forever
    assetsDir: "bundle",
    // the pre-render bundle (dist-ssr) needs no copy of public/
    copyPublicDir: !isSsrBuild,
  },
}));
