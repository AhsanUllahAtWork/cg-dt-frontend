import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";

import { DeleteDoctorDialog } from "@/features/doctors/components/delete-doctor-dialog";
import { renderWithProviders } from "@/test/render-with-providers";
import type { Doctor } from "@/types/domain";

const doctor: Doctor = {
  _id: "a".repeat(24),
  name: "Dr. Test",
  specialization: "Cardiology",
  hospital: "General",
  phone: "+1 555 0100",
  email: "test@example.com",
  patientCount: 3,
  createdAt: "2026-01-01T00:00:00Z",
  updatedAt: "2026-01-01T00:00:00Z",
};

const server = setupServer(
  http.get("*/api/v1/patients/filters", () =>
    HttpResponse.json({ success: true, message: "OK", data: { doctors: [] } })
  )
);
beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

const renderDialog = (patientCount: number) =>
  renderWithProviders(<DeleteDoctorDialog doctor={{ ...doctor, patientCount }} onClose={() => {}} />);

describe("DeleteDoctorDialog", () => {
  it("requires an explicit acknowledgement before cascading", async () => {
    renderDialog(3);
    await userEvent.click(screen.getByRole("radio", { name: /delete the doctor and all their patients/i }));

    expect(screen.getByRole("button", { name: /delete doctor and patients/i })).toBeDisabled();
  });

  it("offers a plain confirmation when the doctor has no patients", () => {
    renderDialog(0);

    expect(screen.queryByRole("radio")).not.toBeInTheDocument();
  });

  it("switches to the safe choices when the API reports assigned patients", async () => {
    server.use(
      http.delete("*/api/v1/doctors/:id", () =>
        HttpResponse.json(
          { success: false, error: { code: "DOCTOR_HAS_PATIENTS", message: "", details: { patientCount: 2 } } },
          { status: 409 }
        )
      )
    );
    renderDialog(0);
    await userEvent.click(screen.getByRole("button", { name: "Delete" }));

    await waitFor(() => expect(screen.getByText(/2 patients are assigned/i)).toBeInTheDocument());
  });
});
