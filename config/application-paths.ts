export const APPLICATION_PATHS = {
  login: "/login",
  dashboard: "/dashboard",
  doctors: "/doctors",
  patients: "/patients",
} as const;

export const doctorDetailPath = (doctorId: string) => `${APPLICATION_PATHS.doctors}/${doctorId}`;
