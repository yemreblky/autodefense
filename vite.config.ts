import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base "./": build çıktısı herhangi bir alt adreste de açılır
export default defineConfig({ base: "./", plugins: [react()] });
