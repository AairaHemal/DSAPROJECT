import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

// ✅ REMOVE lovable-tagger (can cause crash)

export default defineConfig({
  server: {
    host: "localhost",   // ✅ FIX (was "::")
    port: 5173,          // ✅ standard Vite port
  },

  plugins: [react()],

  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});