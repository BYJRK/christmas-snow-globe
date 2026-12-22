import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

// Inlines everything into dist/index.html, which opens by double-click without a server.
export default defineConfig({
  plugins: [viteSingleFile({ removeViteModuleLoader: true })],
  // Windows often reserves the range around the default port 5173.
  server: { port: 8090 },
  preview: { port: 8091 },
});
