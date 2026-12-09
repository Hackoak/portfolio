import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { site, pageTitle } from "./src/site.config";

/**
 * Fills the placeholders in index.html from site.config.ts, so the tab title,
 * the search-result description, the mobile browser chrome colour and <html lang>
 * aren't a second place to remember to edit. Vite type-checks this import for us
 * — which is also why the config file has to stay free of browser-only imports.
 */
function htmlFromConfig(): Plugin {
  const values: Record<string, string> = {
    SITE_TITLE: pageTitle,
    SITE_DESCRIPTION: site.meta.description,
    SITE_THEME_COLOR: site.meta.themeColor,
    SITE_LANG: site.meta.lang,
  };

  return {
    name: "html-from-site-config",
    transformIndexHtml(html) {
      return html.replace(/%(SITE_[A-Z_]+)%/g, (_, key: string) => {
        const value = values[key];
        if (value === undefined) throw new Error(`index.html references unknown placeholder %${key}%`);
        // Escaped because these land inside attributes and element text; an
        // unescaped apostrophe or ampersand in a name or bio would break the tag.
        return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
      });
    },
  };
}

export default defineConfig({
  define: { __BUILD_DATE__: JSON.stringify(new Date().toISOString().slice(0, 10)) },
  plugins: [react(), tailwindcss(), htmlFromConfig()],
});
