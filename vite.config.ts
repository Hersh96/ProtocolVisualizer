import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath, URL } from "node:url";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // Relative base so the built SPA can be hosted anywhere (subpath, iframe, GH Pages).
  base: "./",
  resolve: {
    alias: {
      // Avoids needing @types/node (__dirname); resolves "@/..." to /src.
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
});
