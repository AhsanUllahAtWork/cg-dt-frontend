// @vitest-environment node
import { getResponse } from "msw";
import { beforeEach, describe, expect, it } from "vitest";

import { resetDatabase, type MockDatabase } from "@/mocks/db";
import { handlers } from "@/mocks/handlers/all-handlers";

const BASE = "http://localhost/api/v1";
let database: MockDatabase;

interface CallOptions {
  method?: string;
  body?: unknown;
}

async function call(path: string, { method = "GET", body }: CallOptions = {}) {
  const request = new Request(`${BASE}${path}`, {
    method,
    headers: { cookie: `accessToken=access.${Date.now() + 60_000}.session` },
    body: body ? JSON.stringify(body) : undefined,
  });
  const response = (await getResponse(handlers, request))!;
  return { status: response.status, ...(await response.json()) };
}

beforeEach(() => {
  database = resetDatabase({ refreshTokenId: "session" });
});

describe("mock API rules", () => {
  it("refuses to orphan patients when deleting a doctor", async () => {
    const result = await call(`/doctors/${database.patients[0].doctorId}`, { method: "DELETE" });

    expect(result.error.code).toBe("DOCTOR_HAS_PATIENTS");
  });

  it("never deletes a patient through another doctor", async () => {
    const [patient] = database.patients;
    const other = database.doctors.find((doctor) => doctor._id !== patient.doctorId)!;

    const result = await call(`/doctors/${other._id}/patients/${patient._id}`, { method: "DELETE" });

    expect(result.status).toBe(404);
  });

  it("zero-fills every day of the requested range", async () => {
    const result = await call("/dashboard/analytics?from=2020-01-01&to=2020-01-10");

    expect(result.data.dateStats).toHaveLength(10);
  });

  it("reports a duplicate email on the email field", async () => {
    const { name, specialization, hospital, phone, email } = database.doctors[0];

    const result = await call("/doctors", { method: "POST", body: { name, specialization, hospital, phone, email } });

    expect([result.status, result.error.details[0].field]).toEqual([409, "email"]);
  });
});
