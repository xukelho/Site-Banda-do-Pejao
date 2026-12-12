import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: { main: "index.html", musicos: "musicos/index.html" },
    },
  },
  base: process.env.GITHUB_ACTIONS ? "/Site-Banda-do-Pejao/" : "/",
});
