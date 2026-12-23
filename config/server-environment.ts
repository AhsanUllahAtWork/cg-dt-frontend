import "server-only";

import { z } from "zod";

const serverEnvironmentSchema = z.object({
  isApiMockingEnabled: z.enum(["true", "false"]).default("false"),
  mockAccessTtlSeconds: z.coerce.number().int().positive().default(900),
});

export const serverEnvironment = serverEnvironmentSchema.parse({
  isApiMockingEnabled: process.env.API_MOCKING,
  mockAccessTtlSeconds: process.env.MOCK_ACCESS_TTL_SECONDS,
});
