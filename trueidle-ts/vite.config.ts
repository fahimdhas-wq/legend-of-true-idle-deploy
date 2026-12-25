import { defineConfig } from "vite";

export default defineConfig({
  root: ".",
  base: "/legend-of-true-idle/",
  build: {
    outDir: "dist",
  },
  server: {
    port: 3000,
  },
});
