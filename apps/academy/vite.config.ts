import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  base: process.env.VITE_ACADEMY_BASE ?? "/",
  plugins: [react()],
});
