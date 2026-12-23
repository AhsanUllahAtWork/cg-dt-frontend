import { AbilityBuilder, createMongoAbility, type MongoAbility } from "@casl/ability";

import type { AdminUser } from "@/types/domain";

export type AppAction = "manage" | "create" | "read" | "update" | "delete";
export type AppSubject = "Doctor" | "Patient" | "Analytics" | "all";
export type AppAbility = MongoAbility<[AppAction, AppSubject]>;

/** UI gating only; the Express API remains the authority on permissions. */
export function defineAbilityFor(user: Pick<AdminUser, "role">): AppAbility {
  const { can, build } = new AbilityBuilder<AppAbility>(createMongoAbility);
  if (user.role === "admin") can("manage", "all");
  return build();
}
