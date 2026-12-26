import {defineConfig} from "@playwright/test";
export default defineConfig({testDir:"tests",use:{baseURL:process.env.BASE_URL || "http://127.0.0.1:4403",channel:process.env.BROWSER_CHANNEL},outputDir:"node_modules/.test-results"});
