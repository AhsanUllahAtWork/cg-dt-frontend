import { authHandlers } from "@/mocks/handlers/auth";
import { dashboardHandlers } from "@/mocks/handlers/dashboard";
import { doctorHandlers } from "@/mocks/handlers/doctors";
import { patientHandlers } from "@/mocks/handlers/patients";

/** Order matters: static paths precede `:id` patterns within each group. */
export const handlers = [...authHandlers, ...patientHandlers, ...doctorHandlers, ...dashboardHandlers];
