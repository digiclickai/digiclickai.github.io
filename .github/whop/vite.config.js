import { cloudflare } from "@cloudflare/vite-plugin";
import { whop } from "@whop/cli/vite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [cloudflare({ viteEnvironment: { name: "server" } }), whop()],
});
