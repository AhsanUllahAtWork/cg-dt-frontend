import type { DoctorRecord, PatientRecord } from "@/mocks/db";
import { PATIENT_GENDERS, PATIENT_STATUSES } from "@/types/domain";

const DOCTORS = [
  ["Dr. Amina Rahman", "Cardiology", "City General Hospital"],
  ["Dr. Benjamin Okafor", "Neurology", "Lakeside Medical Center"],
  ["Dr. Carmen Alvarez", "Pediatrics", "Green Valley Clinic"],
  ["Dr. Daniel Kim", "Orthopedics", "City General Hospital"],
  ["Dr. Elena Petrova", "Dermatology", "Riverside Health"],
  ["Dr. Farid Hossain", "Endocrinology", "Lakeside Medical Center"],
  ["Dr. Grace Mensah", "Oncology", "St. Mary's Hospital"],
  ["Dr. Hiroshi Tanaka", "Cardiology", "Riverside Health"],
  ["Dr. Isabella Rossi", "Psychiatry", "Green Valley Clinic"],
  ["Dr. Jamal Carter", "Pulmonology", "City General Hospital"],
  ["Dr. Kavya Iyer", "Gastroenterology", "St. Mary's Hospital"],
  ["Dr. Lars Nyström", "Neurology", "Riverside Health"],
  ["Dr. Mariam Al-Farsi", "Pediatrics", "Lakeside Medical Center"],
  [
    "Dr. Nathaniel Bartholomew Featherstonehaugh",
    "Rheumatology",
    "The Royal Northern Teaching Hospital and Research Institute",
  ],
  ["Dr. Olivia Brooks", "General Medicine", "Green Valley Clinic"],
  ["Dr. Pedro Silva", "Cardiology", "City General Hospital"],
] as const;

const FIRST_NAMES = [
  "Ayesha",
  "Bilal",
  "Chloe",
  "David",
  "Esra",
  "Felix",
  "Gita",
  "Hassan",
  "Ines",
  "Jonas",
  "Khadija",
  "Liam",
];
const LAST_NAMES = ["Ahmed", "Baker", "Costa", "Das", "Evans", "Fischer", "Garcia"];
const CONDITIONS = [
  "Hypertension",
  "Diabetes",
  "Asthma",
  "Migraine",
  "Arthritis",
  "Eczema",
  "Anxiety",
  "Gastritis",
  "Anemia",
  "Back pain",
];
const PATIENT_COUNT = 64;
const HISTORY_DAYS = 60;
const MILLISECONDS_PER_DAY = 86_400_000;

const daysAgo = (days: number) => new Date(Date.now() - days * MILLISECONDS_PER_DAY).toISOString();

export function createSeedData(createId: () => string): { doctors: DoctorRecord[]; patients: PatientRecord[] } {
  const doctors = DOCTORS.map(([name, specialization, hospital], index): DoctorRecord => {
    const createdAt = daysAgo(Math.round((HISTORY_DAYS * (DOCTORS.length - index)) / DOCTORS.length));
    const handle = name
      .replace("Dr. ", "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[^a-z]+/g, ".");
    return {
      _id: createId(),
      name,
      specialization,
      hospital,
      phone: `+1 555 01${String(index).padStart(2, "0")}`,
      email: `${handle}@doctortracker.com`,
      createdAt,
      updatedAt: createdAt,
    };
  });

  // The last doctor stays without patients, so the zero-patient paths can be exercised.
  const assignable = doctors.slice(0, -1);
  const patients = Array.from({ length: PATIENT_COUNT }, (_, index): PatientRecord => {
    const createdAt = daysAgo((index * 7) % HISTORY_DAYS);
    const name = `${FIRST_NAMES[index % FIRST_NAMES.length]} ${LAST_NAMES[index % LAST_NAMES.length]}`;
    return {
      _id: createId(),
      name,
      age: 5 + ((index * 13) % 80),
      gender: PATIENT_GENDERS[index % 7 === 0 ? 2 : index % 2],
      phone: `+1 555 2${String(index).padStart(3, "0")}`,
      email: index % 4 === 0 ? undefined : `${name.toLowerCase().replace(" ", ".")}${index}@example.com`,
      condition: CONDITIONS[(index * 3 + Math.floor(index / 7)) % CONDITIONS.length],
      status: PATIENT_STATUSES[index % PATIENT_STATUSES.length],
      visitDate: createdAt,
      // Everyone gets a patient or two, and the first few doctors carry heavier loads.
      doctorId: assignable[index < assignable.length ? index : (index * index) % assignable.length]._id,
      createdAt,
      updatedAt: createdAt,
    };
  });

  return { doctors, patients };
}
