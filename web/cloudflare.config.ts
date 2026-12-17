import { defineConfig } from "cf/config";
import * as entrypoint from "@astrojs/cloudflare/entrypoints/server" with { type: "cf-worker" };

export default defineConfig({
	worker: {
		name: "solace",
		compatibilityDate: "2026-12-17",
		compatibilityFlags: ["global_fetch_strictly_public"],
		entrypoint,
		domains: ["solace.nandan.fyi"],
		assets: { notFoundHandling: "404-page" },
		observability: { enabled: true },
	},
});
