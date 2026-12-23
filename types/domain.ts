export const PATIENT_STATUSES = ["Active", "Under Treatment", "Recovered", "Critical"] as const;
export const PATIENT_GENDERS = ["Male", "Female", "Other"] as const;

export type PatientStatus = (typeof PATIENT_STATUSES)[number];
export type PatientGender = (typeof PATIENT_GENDERS)[number];

export interface AdminUser {
  _id: string;
  name: string;
  email: string;
  role: "admin";
}

export interface Doctor {
  _id: string;
  name: string;
  specialization: string;
  hospital: string;
  phone: string;
  email: string;
  patientCount: number;
  createdAt: string;
  updatedAt: string;
}

export type DoctorSummary = Pick<Doctor, "_id" | "name" | "specialization"> & { hospital?: string };

export interface Patient {
  _id: string;
  name: string;
  age: number;
  gender: PatientGender;
  phone: string;
  email?: string;
  condition: string;
  status: PatientStatus;
  notes?: string;
  visitDate: string;
  doctorId: string;
  doctor?: DoctorSummary;
  createdAt: string;
  updatedAt: string;
}

export interface DoctorFilterOptions {
  specializations: string[];
  hospitals: string[];
}

export interface PatientFilterOptions {
  conditions: string[];
  statuses: PatientStatus[];
  genders: PatientGender[];
  doctors: DoctorSummary[];
}
