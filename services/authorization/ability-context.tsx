"use client";

import { createContext, useContext } from "react";

import { defineAbilityFor, type AppAbility } from "@/services/authorization/ability";

/** Denies everything until the session guard provides the signed-in user's ability. */
export const AbilityContext = createContext<AppAbility>(defineAbilityFor({ role: undefined as never }));

export const useAbility = () => useContext(AbilityContext);
