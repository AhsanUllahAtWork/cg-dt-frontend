import type { PatientStatus } from "@/types/domain";

export interface PatientsPerDoctor {
  doctorId: string;
  name: string;
  specialization: string;
  hospital: string;
  patientCount: number;
}

export interface DateStat {
  date: string;
  doctorsAdded: number;
  patientsAdded: number;
}

export interface Analytics {
  summary: {
    totalDoctors: number;
    totalPatients: number;
    avgPatientsPerDoctor: number;
    doctorsAddedInRange: number;
    patientsAddedInRange: number;
    doctorsWithoutPatients: number;
  };
  patientsPerDoctor: PatientsPerDoctor[];
  dateStats: DateStat[];
  breakdowns: {
    patientsByCondition: { condition: string; count: number }[];
    doctorsBySpecialization: { specialization: string; count: number }[];
    patientsByStatus: { status: PatientStatus; count: number }[];
  };
}
