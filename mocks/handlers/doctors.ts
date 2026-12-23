import { http } from "msw";

import { doctorSchema } from "@/features/doctors/schemas/doctor-schema";
import { createId, getDatabase, type DoctorRecord } from "@/mocks/db";
import { failure, notFound, parseBody, protectedResolver, success } from "@/mocks/http-utils";
import { isWithinDates, matchesSearch, sortAndPaginate } from "@/mocks/list-utils";

const OBJECT_ID_PATTERN = /^[a-f0-9]{24}$/;

export const withPatientCount = (doctor: DoctorRecord) => ({
  ...doctor,
  patientCount: getDatabase().patients.filter((patient) => patient.doctorId === doctor._id).length,
});

/** Finds a doctor, or returns the `400`/`404` the API would send. */
export function findDoctor(id: unknown) {
  if (typeof id !== "string" || !OBJECT_ID_PATTERN.test(id)) {
    return {
      doctor: null,
      response: failure({ status: 400, code: "VALIDATION_ERROR", message: "Request validation failed" }),
    };
  }
  const doctor = getDatabase().doctors.find((candidate) => candidate._id === id);
  return doctor ? { doctor, response: null } : { doctor: null, response: notFound("Doctor not found") };
}

const duplicateEmail = () =>
  failure({
    status: 409,
    code: "DUPLICATE_KEY",
    message: "A record with this email already exists",
    details: [{ field: "email", message: "Already in use" }],
  });

const isEmailTaken = (email: string, ownId?: string) =>
  getDatabase().doctors.some((doctor) => doctor.email === email && doctor._id !== ownId);

export const doctorHandlers = [
  http.get(
    "*/api/v1/doctors/filters",
    protectedResolver(() => {
      const distinct = (key: "specialization" | "hospital") =>
        [...new Set(getDatabase().doctors.map((doctor) => doctor[key]))].sort();
      return success({ specializations: distinct("specialization"), hospitals: distinct("hospital") });
    })
  ),

  http.get(
    "*/api/v1/doctors",
    protectedResolver(({ request }) => {
      const params = new URL(request.url).searchParams;
      const rows = getDatabase()
        .doctors.filter(
          (doctor) =>
            matchesSearch(params.get("search"), [
              doctor.name,
              doctor.email,
              doctor.phone,
              doctor.specialization,
              doctor.hospital,
            ]) &&
            (!params.get("specialization") || doctor.specialization === params.get("specialization")) &&
            (!params.get("hospital") || doctor.hospital === params.get("hospital")) &&
            isWithinDates(doctor.createdAt, params)
        )
        .map(withPatientCount);
      const { data, meta } = sortAndPaginate(rows, params);
      return success(data, { meta });
    })
  ),

  http.post(
    "*/api/v1/doctors",
    protectedResolver(async ({ request }) => {
      const { data, response } = await parseBody(request, doctorSchema);
      if (!data) return response;
      if (isEmailTaken(data.email)) return duplicateEmail();

      const now = new Date().toISOString();
      const doctor = { ...data, _id: createId(), createdAt: now, updatedAt: now };
      getDatabase().doctors.push(doctor);
      return success(withPatientCount(doctor), { status: 201 });
    })
  ),

  http.get(
    "*/api/v1/doctors/:id",
    protectedResolver(({ params }) => {
      const { doctor, response } = findDoctor(params.id);
      return doctor ? success(withPatientCount(doctor)) : response;
    })
  ),

  http.patch(
    "*/api/v1/doctors/:id",
    protectedResolver(async ({ request, params }) => {
      const found = findDoctor(params.id);
      if (!found.doctor) return found.response;
      const { data, response } = await parseBody(request, doctorSchema.partial());
      if (!data) return response;
      if (data.email && isEmailTaken(data.email, found.doctor._id)) return duplicateEmail();

      Object.assign(found.doctor, data, { updatedAt: new Date().toISOString() });
      return success(withPatientCount(found.doctor));
    })
  ),

  http.delete(
    "*/api/v1/doctors/:id",
    protectedResolver(({ request, params }) => {
      const { doctor, response } = findDoctor(params.id);
      if (!doctor) return response;

      const database = getDatabase();
      const query = new URL(request.url).searchParams;
      const reassignTo = query.get("reassignTo");
      const { patientCount } = withPatientCount(doctor);

      if (reassignTo) {
        const target = findDoctor(reassignTo);
        if (!target.doctor || reassignTo === doctor._id) {
          return failure({ status: 400, code: "VALIDATION_ERROR", message: "Choose a different, existing doctor" });
        }
        for (const patient of database.patients) if (patient.doctorId === doctor._id) patient.doctorId = reassignTo;
      } else if (query.get("cascade") === "true") {
        database.patients = database.patients.filter((patient) => patient.doctorId !== doctor._id);
      } else if (patientCount > 0) {
        return failure({
          status: 409,
          code: "DOCTOR_HAS_PATIENTS",
          message: "Doctor has patients",
          details: { patientCount },
        });
      }

      database.doctors = database.doctors.filter((candidate) => candidate._id !== doctor._id);
      return success({ _id: doctor._id });
    })
  ),
];
