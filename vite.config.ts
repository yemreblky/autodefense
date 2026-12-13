import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base "./": build çıktısı herhangi bir alt adreste de açılır. noron.html: 3B harita, index.html: sade görünüm.
export default defineConfig({ base: "./", plugins: [react()], build: { rolldownOptions: { input: ["index.html", "noron.html"] } } });
