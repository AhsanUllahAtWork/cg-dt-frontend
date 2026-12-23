import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;

export default defineConfig({
  testDir: "./e2e",
  // The mock API keeps one in-memory database and one session, so tests run one at a time.
  workers: 1,
  use: { baseURL: `http://localhost:${PORT}`, trace: "retain-on-failure" },
  projects: [{ name: "chrome", use: { ...devices["Desktop Chrome"], channel: "chrome" } }],
  webServer: {
    command: `npm run build && npx next start --port ${PORT}`,
    url: `http://localhost:${PORT}/login`,
    env: { API_MOCKING: "true", NEXT_PUBLIC_API_BASE_URL: "/api/v1", MOCK_ACCESS_TTL_SECONDS: "5" },
    reuseExistingServer: false,
    timeout: 180_000,
  },
});
