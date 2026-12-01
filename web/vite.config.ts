import path from "node:path";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react-swc";
import tailwindcss from "@tailwindcss/vite";

const BACKEND = process.env.WS_BACKEND ?? "http://127.0.0.1:3000";
const proxied = ["/api", "/proxy", "/stats", "/sync", "/auth", "/backup", "/logs", "/swagger", "/utils", "/env.js"];

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, path.resolve(__dirname, "../backend"), "JS_");

  return {
    base: env.JS_BASE_URL ?? "/",
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: { "@": path.resolve(__dirname, "src") },
    },
    server: {
      port: 3001,
      proxy: {
        ...Object.fromEntries(proxied.map((p) => [p, { target: BACKEND, changeOrigin: true }])),
        "/socket.io": { target: BACKEND, changeOrigin: true, ws: true },
      },
    },
    build: {
      outDir: path.resolve(__dirname, "../dist"),
      emptyOutDir: true,
      target: "es2020",
      chunkSizeWarningLimit: 1200,
    },
  };
});
