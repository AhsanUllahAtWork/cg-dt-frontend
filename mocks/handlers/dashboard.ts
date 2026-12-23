import { http } from "msw";

import { getDatabase } from "@/mocks/db";
import { withPatientCount } from "@/mocks/handlers/doctors";
import { failure, protectedResolver, success } from "@/mocks/http-utils";

const MAX_CONDITIONS = 8;
const MAX_DAILY_BUCKETS = 366;
const MILLISECONDS_PER_DAY = 86_400_000;

function countBy<T>(rows: T[], key: (row: T) => string) {
  const counts = new Map<string, number>();
  for (const row of rows) counts.set(key(row), (counts.get(key(row)) ?? 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1]);
}

/** The first day of the day, week (Monday) or month containing `day`. */
function toBucket(day: string, granularity: string): string {
  if (granularity === "month") return `${day.slice(0, 7)}-01`;
  if (granularity !== "week") return day;
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() - ((date.getUTCDay() + 6) % 7));
  return date.toISOString().slice(0, 10);
}

export const dashboardHandlers = [
  http.get(
    "*/api/v1/dashboard/analytics",
    protectedResolver(({ request }) => {
      const params = new URL(request.url).searchParams;
      const to = params.get("to") ?? new Date().toISOString().slice(0, 10);
      const from =
        params.get("from") ?? new Date(Date.parse(to) - 29 * MILLISECONDS_PER_DAY).toISOString().slice(0, 10);
      const granularity = params.get("granularity") ?? "day";
      const topN = Math.min(Number(params.get("topN")) || 10, 25);
      const spanDays = (Date.parse(to) - Date.parse(from)) / MILLISECONDS_PER_DAY + 1;

      if (!(spanDays >= 1) || (granularity === "day" && spanDays > MAX_DAILY_BUCKETS)) {
        return failure({ status: 400, code: "VALIDATION_ERROR", message: "Invalid date range" });
      }

      const toLocalDay = new Intl.DateTimeFormat("en-CA", { timeZone: params.get("tz") ?? "UTC" });
      const dayOf = (row: { createdAt: string }) => toLocalDay.format(new Date(row.createdAt));
      const isInRange = (row: { createdAt: string }) => dayOf(row) >= from && dayOf(row) <= to;
      const { doctors, patients } = getDatabase();
      const counted = doctors.map(withPatientCount);
      const doctorsInRange = doctors.filter(isInRange);
      const patientsInRange = patients.filter(isInRange);

      const buckets = new Map<string, { date: string; doctorsAdded: number; patientsAdded: number }>();
      for (let time = Date.parse(from); time <= Date.parse(to); time += MILLISECONDS_PER_DAY) {
        const date = toBucket(new Date(time).toISOString().slice(0, 10), granularity);
        buckets.set(date, { date, doctorsAdded: 0, patientsAdded: 0 });
      }
      for (const doctor of doctorsInRange) buckets.get(toBucket(dayOf(doctor), granularity))!.doctorsAdded += 1;
      for (const patient of patientsInRange) buckets.get(toBucket(dayOf(patient), granularity))!.patientsAdded += 1;

      const conditions = countBy(patients, (patient) => patient.condition).map(([condition, count]) => ({
        condition,
        count,
      }));
      const patientsByCondition =
        conditions.length <= MAX_CONDITIONS
          ? conditions
          : [
              ...conditions.slice(0, MAX_CONDITIONS),
              {
                condition: "Other",
                count: conditions.slice(MAX_CONDITIONS).reduce((sum, entry) => sum + entry.count, 0),
              },
            ];

      return success({
        summary: {
          totalDoctors: doctors.length,
          totalPatients: patients.length,
          avgPatientsPerDoctor: doctors.length ? Math.round((patients.length / doctors.length) * 10) / 10 : 0,
          doctorsAddedInRange: doctorsInRange.length,
          patientsAddedInRange: patientsInRange.length,
          doctorsWithoutPatients: counted.filter((doctor) => doctor.patientCount === 0).length,
        },
        patientsPerDoctor: counted
          .sort((a, b) => b.patientCount - a.patientCount)
          .slice(0, topN)
          .map(({ _id, name, specialization, hospital, patientCount }) => ({
            doctorId: _id,
            name,
            specialization,
            hospital,
            patientCount,
          })),
        dateStats: [...buckets.values()],
        breakdowns: {
          patientsByCondition,
          doctorsBySpecialization: countBy(doctors, (doctor) => doctor.specialization).map(
            ([specialization, count]) => ({ specialization, count })
          ),
          patientsByStatus: countBy(patients, (patient) => patient.status).map(([status, count]) => ({
            status,
            count,
          })),
        },
      });
    })
  ),
];
