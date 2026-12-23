import { createSeedData } from "@/mocks/seed";
import type { AdminUser, Doctor, Patient } from "@/types/domain";

export type DoctorRecord = Omit<Doctor, "patientCount">;
export type PatientRecord = Omit<Patient, "doctor">;

export interface MockDatabase {
  admin: AdminUser & { password: string };
  doctors: DoctorRecord[];
  patients: PatientRecord[];
  /** Id of the only refresh token still accepted; rotation replaces it. */
  refreshTokenId: string | null;
  accessTtlSeconds: number;
}

const DEFAULT_ACCESS_TTL_SECONDS = 900;

export function createDatabase(accessTtlSeconds = DEFAULT_ACCESS_TTL_SECONDS): MockDatabase {
  return {
    admin: {
      _id: createId(),
      name: "Clinic Admin",
      email: "admin@doctortracker.com",
      password: "Admin@123456",
      role: "admin",
    },
    ...createSeedData(createId),
    refreshTokenId: null,
    accessTtlSeconds,
  };
}

/** A 24-hex identifier shaped like a MongoDB ObjectId. */
export function createId(): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(12)), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

const globalStore = globalThis as typeof globalThis & { doctorTrackerMockDatabase?: MockDatabase };

/** Process-wide in-memory database; restarting the server resets it. */
export function getDatabase(): MockDatabase {
  const ttl = Number(process.env.MOCK_ACCESS_TTL_SECONDS) || undefined;
  return (globalStore.doctorTrackerMockDatabase ??= createDatabase(ttl));
}

export function resetDatabase(overrides: Partial<MockDatabase> = {}): MockDatabase {
  return (globalStore.doctorTrackerMockDatabase = { ...createDatabase(), ...overrides });
}
