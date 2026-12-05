import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { cloudflare } from "@cloudflare/vite-plugin";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

const archive = new URL("./data/phrases.json", import.meta.url);
const sample = new URL("./src/data/phrases.json", import.meta.url);

export default defineConfig(({ command, mode }) => ({
	plugins: [
		react(),
		tailwindcss(),
		command === "build" && mode !== "static" && cloudflare(),
	],
	resolve: {
		alias: {
			"@phrase-data": fileURLToPath(existsSync(archive) ? archive : sample),
		},
	},
	test: { environment: "happy-dom" },
}));
