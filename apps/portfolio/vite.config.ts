import { cloudflare } from "@cloudflare/vite-plugin";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig(({ command, mode }) => ({
	plugins: [react(), command === "build" && mode !== "static" && cloudflare()],
}));
