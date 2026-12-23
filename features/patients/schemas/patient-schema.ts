import { z } from "zod";

import { PHONE_PATTERN } from "@/features/doctors/schemas/doctor-schema";
import { PATIENT_GENDERS, PATIENT_STATUSES } from "@/types/domain";

/** Validation messages are keys of the `validation` namespace in `messages/`. */
export const patientSchema = z.object({
  name: z.string().trim().min(2, "name").max(120, "name"),
  age: z.number({ error: "age" }).int("age").min(0, "age").max(130, "age"),
  gender: z.enum(PATIENT_GENDERS, { error: "gender" }),
  phone: z.string().trim().regex(PHONE_PATTERN, "phone"),
  email: z.union([z.literal(""), z.string().trim().toLowerCase().pipe(z.email("email"))], { error: "email" }),
  condition: z.string().trim().min(2, "condition").max(120, "condition"),
  status: z.enum(PATIENT_STATUSES, { error: "status" }),
  notes: z.string().trim().max(1000, "notes"),
  visitDate: z.iso.date("visitDate"),
  doctorId: z.string().min(1, "doctor"),
});

export type PatientInput = z.infer<typeof patientSchema>;
