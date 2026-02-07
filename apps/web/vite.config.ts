import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig(({ mode }) => {
  // Load env file based on `mode` in the current working directory.
  // Load all env vars including those without VITE_ prefix for SSR
  const env = loadEnv(mode, process.cwd(), "VITE_");

  return {
    plugins: [tsconfigPaths(), tailwindcss(), tanstackStart(), viteReact()],
    server: {
      port: 3001,
    },
    // Make VITE_ prefixed env vars available during SSR via process.env
    define: {
      "process.env.VITE_SERVER_URL": JSON.stringify(env.VITE_SERVER_URL),
      "process.env.VITE_WEB_URL": JSON.stringify(env.VITE_WEB_URL),
    },
  };
});
