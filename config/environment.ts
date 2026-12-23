import { z } from "zod";

const publicEnvironmentSchema = z.object({
  apiBaseUrl: z.string().min(1).default("/api/v1"),
  shouldShowDemoCredentials: z.enum(["true", "false"]).default("false"),
});

/** Browser-safe environment. Each variable is referenced literally so Next.js can inline it. */
export const environment = publicEnvironmentSchema.parse({
  apiBaseUrl: process.env.NEXT_PUBLIC_API_BASE_URL,
  shouldShowDemoCredentials: process.env.NEXT_PUBLIC_SHOW_DEMO_CREDENTIALS,
});
