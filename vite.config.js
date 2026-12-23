import { defineConfig } from "vite";

export default defineConfig({
  // Windows often reserves the range around the default port 5173.
  server: { port: 8090 },
  preview: { port: 8091 },
});
