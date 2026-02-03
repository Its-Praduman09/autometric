import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // This forces Vite to look for index.html in the current folder
  root: process.cwd(),
  server: {
    port: 5173,
    strictPort: true,
  },
});
