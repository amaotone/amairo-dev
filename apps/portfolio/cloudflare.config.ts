import { defineConfig } from "cf/config";

export default defineConfig({
	worker: {
		name: "amairo-dev",
		compatibilityDate: "2026-12-05",
		domains: ["www.amairo.dev", "amairo.dev"],
	},
});
