import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { readFileSync, writeFileSync, mkdirSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const packageJson = JSON.parse(
  readFileSync(join(__dirname, "package.json"), "utf8")
);

// Unique version on every build so CacheBuster forces a reload after deploy
const appVersion = `${packageJson.version}.${Date.now()}`;

function generateMetaJson() {
  const metaPath = join(__dirname, "public", "meta.json");
  mkdirSync(dirname(metaPath), { recursive: true });
  writeFileSync(metaPath, JSON.stringify({ version: appVersion }));
  console.log(`meta.json saved with v${appVersion}`);
}

export default defineConfig({
  define: {
    __APP_VERSION__: JSON.stringify(appVersion),
  },
  plugins: [
    react(),
    {
      name: "generate-meta-json",
      buildStart() {
        generateMetaJson();
      },
    },
  ],
  esbuild: {
    loader: "jsx",
  },
  build: {
    manifest: true,
  },
  optimizeDeps: {
    include: ["jalaali-js"],
  },
});
