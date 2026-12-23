import type { PatientInput } from "@/features/patients/schemas/patient-schema";
import type { Patient } from "@/types/domain";

interface FormValuesOptions {
  patient?: Patient;
  lockedDoctorId?: string;
  today: string;
}

export function toPatientFormValues({ patient, lockedDoctorId, today }: FormValuesOptions): PatientInput {
  return {
    name: patient?.name ?? "",
    age: patient?.age ?? Number.NaN,
    gender: patient?.gender ?? "Female",
    phone: patient?.phone ?? "",
    email: patient?.email ?? "",
    condition: patient?.condition ?? "",
    status: patient?.status ?? "Active",
    notes: patient?.notes ?? "",
    visitDate: patient?.visitDate.slice(0, 10) ?? today,
    doctorId: patient?.doctorId ?? lockedDoctorId ?? "",
  };
}
