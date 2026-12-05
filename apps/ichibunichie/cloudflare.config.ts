import { defineConfig } from "cf/config";

export default defineConfig({
	worker: {
		name: "ichibunichie",
		compatibilityDate: "2026-12-01",
		domains: ["ichibunichie.com"],
	},
});
