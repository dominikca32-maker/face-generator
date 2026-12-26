import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Relative base, so the built editor runs from any folder (GitHub Pages included).
export default defineConfig({ base: "./", plugins: [react()] });
