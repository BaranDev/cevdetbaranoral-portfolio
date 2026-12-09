// Build-time pre-render of the home page (see scripts/prerender.mjs). The
// client still mounts with createRoot and replaces this markup on boot.
import { renderToString } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { AppRoutes } from "./App";
import { ThemeProvider } from "./context/ThemeContext";

export const render = (url: string) =>
  renderToString(
    <ThemeProvider>
      <MemoryRouter initialEntries={[url]}>
        <AppRoutes />
      </MemoryRouter>
    </ThemeProvider>,
  );
