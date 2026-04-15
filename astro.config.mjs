import { defineConfig, passthroughImageService } from "astro/config";
import { storyblok } from "@storyblok/astro";
import { buildComponentsMap } from "./src/lib/mapStoryblokComponents";
import { globSync } from "glob";
import tailwind from "@astrojs/tailwind";
import basicSsl from "@vitejs/plugin-basic-ssl";
import vue from "@astrojs/vue";
import react from "@astrojs/react";
import dotenv from "dotenv";
import vercel from "@astrojs/vercel";
import node from "@astrojs/node";
import AutoImport from "unplugin-auto-import/astro";
import removeConsole from "vite-plugin-remove-console";
import path from "node:path";
import { pathToFileURL } from "node:url";

dotenv.config();

// Map every .astro component/layout to an auto-import { default as <n> }
function mapAstroComponents(globPattern, cwd = process.cwd()) {
  const map = {};
  const files = globSync(globPattern, {
    cwd,
    absolute: true,
    nodir: true,
  });

  for (const file of files) {
    const base = path.basename(file, ".astro");
    map[pathToFileURL(file).href] = [["default", base]];
  }

  return map;
}

export default defineConfig({
  trailingSlash: "ignore",
  site: process.env.DOMAIN_NAME || "https://localhost:3000",
  output: "server",
  adapter: process.env.VERCEL
    ? vercel({ imageService: true })
    : node({ mode: "standalone" }),
  outDir: "./dist",
  server: { port: 3000 },

  vite: {
    plugins: [basicSsl(), removeConsole()],
    server: { https: true },
  },

  image: {
    service: passthroughImageService(),
    domains: ["a.storyblok.com"],
    remotePatterns: [{ protocol: "https" }],
  },

  integrations: [
    tailwind({ nesting: true }),
    // Auto-import every layout, custom component, and select common Storyblok components (tree-shaken by Astro)
    AutoImport({
      include: [/\.astro$/],
      imports: [
        {
          ...mapAstroComponents("src/components/**/*.astro"),
          ...mapAstroComponents("src/layouts/**/*.astro"),
          ...mapAstroComponents("src/vendor/**/*.astro"),
        },
        {
          "@storyblok/astro": [
            "renderRichText",
            "storyblokEditable",
            "useStoryblokApi",
            "getLiveStory",
          ]
        },
        {
          "astro:assets": ["Image"],
        },
      ],
    }),
    storyblok({
      accessToken: process.env.STORYBLOK_API_TOKEN,
      livePreview: true,
      enableFallbackComponent: true,
      apiOptions: { region: "eu" },
      components: buildComponentsMap(),
    }),
    vue({ appEntrypoint: "/src/pages/_app" }),
    react(),
  ],
});
