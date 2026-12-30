import { defineConfig } from "@playwright/test";

// Starts the booking API and a production build of the site, then tests in Chrome.
export default defineConfig({
  testDir: "./e2e",
  reporter: "list",
  use: { baseURL: "http://localhost:3000", channel: "chrome", trace: "retain-on-failure" },
  webServer: [
    {
      command: "node api-service/server.js",
      url: "http://localhost:4000/api/v1/resources",
      reuseExistingServer: true,
    },
    {
      command: "npm run build && npm run start",
      url: "http://localhost:3000/api/health",
      reuseExistingServer: true,
      timeout: 240_000,
      env: {
        API_BASE_URL: "http://localhost:4000",
        NEXTAUTH_URL: "http://localhost:3000",
        NEXTAUTH_SECRET: "only-used-by-the-end-to-end-test",
      },
    },
  ],
});
