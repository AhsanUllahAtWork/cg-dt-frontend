import { z } from "zod";

export const PHONE_PATTERN = /^\+?[\d\s().-]{7,20}$/;

/** Validation messages are keys of the `validation` namespace in `messages/`. */
export const doctorSchema = z.object({
  name: z.string().trim().min(2, "name").max(120, "name"),
  specialization: z.string().trim().min(2, "specialization").max(100, "specialization"),
  hospital: z.string().trim().min(2, "hospital").max(150, "hospital"),
  phone: z.string().trim().regex(PHONE_PATTERN, "phone"),
  email: z.string().trim().toLowerCase().pipe(z.email("email")),
});

export type DoctorInput = z.infer<typeof doctorSchema>;
