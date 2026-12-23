import { http } from "msw";

import { patientSchema } from "@/features/patients/schemas/patient-schema";
import { createId, getDatabase, type PatientRecord } from "@/mocks/db";
import { findDoctor } from "@/mocks/handlers/doctors";
import { notFound, parseBody, protectedResolver, success } from "@/mocks/http-utils";
import { isWithinDates, matchesSearch, sortAndPaginate } from "@/mocks/list-utils";
import { PATIENT_GENDERS, PATIENT_STATUSES } from "@/types/domain";

const createSchema = patientSchema.partial({ email: true, notes: true, visitDate: true, status: true });
const EXACT_FILTERS = ["condition", "status", "gender", "doctorId"] as const;

function withDoctor(patient: PatientRecord) {
  const doctor = getDatabase().doctors.find((candidate) => candidate._id === patient.doctorId);
  const summary = doctor && {
    _id: doctor._id,
    name: doctor.name,
    specialization: doctor.specialization,
    hospital: doctor.hospital,
  };
  return { ...patient, doctor: summary };
}

interface ListOptions {
  params: URLSearchParams;
  doctorId?: string;
}

function listPatients({ params, doctorId }: ListOptions) {
  const dateField = params.get("dateField") === "visitDate" ? "visitDate" : "createdAt";
  const rows = getDatabase()
    .patients.map(withDoctor)
    .filter(
      (patient) =>
        (!doctorId || patient.doctorId === doctorId) &&
        matchesSearch(params.get("search"), [
          patient.name,
          patient.phone,
          patient.email,
          patient.condition,
          doctorId ? undefined : patient.doctor?.name,
        ]) &&
        EXACT_FILTERS.every((key) => !params.get(key) || patient[key] === params.get(key)) &&
        isWithinDates(patient[dateField], params)
    );
  const { data, meta } = sortAndPaginate(rows, params);
  return success(data, { meta });
}

interface CreateOptions {
  request: Request;
  doctorId?: string;
}

async function createPatient({ request, doctorId }: CreateOptions) {
  const body = await request.json().catch(() => null);
  // On the nested route the URL wins over any doctorId in the body.
  const merged = new Request(request.url, {
    method: "POST",
    body: JSON.stringify(doctorId ? { ...body, doctorId } : body),
  });
  const { data, response } = await parseBody(merged, createSchema);
  if (!data) return response;
  const found = findDoctor(data.doctorId);
  if (!found.doctor) return found.response;

  const now = new Date().toISOString();
  const patient: PatientRecord = {
    ...data,
    email: data.email || undefined,
    status: data.status ?? "Active",
    visitDate: data.visitDate ?? now,
    _id: createId(),
    createdAt: now,
    updatedAt: now,
  };
  getDatabase().patients.push(patient);
  return success(withDoctor(patient), { status: 201 });
}

export const patientHandlers = [
  http.get(
    "*/api/v1/doctors/:id/patients",
    protectedResolver(({ request, params }) => {
      const { doctor, response } = findDoctor(params.id);
      return doctor ? listPatients({ params: new URL(request.url).searchParams, doctorId: doctor._id }) : response;
    })
  ),

  http.post(
    "*/api/v1/doctors/:id/patients",
    protectedResolver(({ request, params }) => {
      const { doctor, response } = findDoctor(params.id);
      return doctor ? createPatient({ request, doctorId: doctor._id }) : response;
    })
  ),

  http.delete(
    "*/api/v1/doctors/:id/patients/:patientId",
    protectedResolver(({ params }) => {
      const database = getDatabase();
      const patient = database.patients.find((item) => item._id === params.patientId && item.doctorId === params.id);
      if (!patient) return notFound("Patient not found");
      database.patients = database.patients.filter((item) => item !== patient);
      return success({ _id: patient._id });
    })
  ),

  http.get(
    "*/api/v1/patients/filters",
    protectedResolver(() => {
      const { patients, doctors } = getDatabase();
      return success({
        conditions: [...new Set(patients.map((patient) => patient.condition))].sort(),
        statuses: PATIENT_STATUSES,
        genders: PATIENT_GENDERS,
        doctors: doctors
          .map(({ _id, name, specialization }) => ({ _id, name, specialization }))
          .sort((a, b) => a.name.localeCompare(b.name)),
      });
    })
  ),

  http.get(
    "*/api/v1/patients",
    protectedResolver(({ request }) => listPatients({ params: new URL(request.url).searchParams }))
  ),

  http.post(
    "*/api/v1/patients",
    protectedResolver(({ request }) => createPatient({ request }))
  ),

  http.patch(
    "*/api/v1/patients/:id",
    protectedResolver(async ({ request, params }) => {
      const patient = getDatabase().patients.find((item) => item._id === params.id);
      if (!patient) return notFound("Patient not found");
      const { data, response } = await parseBody(request, patientSchema.partial());
      if (!data) return response;
      if (data.doctorId) {
        const found = findDoctor(data.doctorId);
        if (!found.doctor) return found.response;
      }
      Object.assign(patient, data, { updatedAt: new Date().toISOString() });
      if (data.email === "") patient.email = undefined;
      return success(withDoctor(patient));
    })
  ),

  http.delete(
    "*/api/v1/patients/:id",
    protectedResolver(({ params }) => {
      const database = getDatabase();
      if (!database.patients.some((item) => item._id === params.id)) return notFound("Patient not found");
      database.patients = database.patients.filter((item) => item._id !== params.id);
      return success({ _id: params.id });
    })
  ),
];
