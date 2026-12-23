"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState, type ReactNode } from "react";

import { QueryErrorState } from "@/components/common/query-error-state";
import { AppSkeleton } from "@/components/shell/app-skeleton";
import { useCurrentUser } from "@/features/auth/services/auth-queries";
import { leaveSession } from "@/features/auth/utils/leave-session";
import { apiClient, onSessionExpired } from "@/lib/api-client/fetch-client";
import { ApiError } from "@/lib/api-client/api-error";
import { AbilityContext } from "@/services/authorization/ability-context";
import { defineAbilityFor } from "@/services/authorization/ability";
import { broadcastSessionEnd, subscribeToSessionEnd, type SessionEndReason } from "@/services/auth/session-channel";
import type { AdminUser } from "@/types/domain";

/** Renders portal content only after `GET /auth/me` confirms the session. */
export function SessionGuard({ children }: { children: (user: AdminUser) => ReactNode }) {
  const queryClient = useQueryClient();
  const [isLeaving, setIsLeaving] = useState(false);
  const { data: user, error, refetch } = useCurrentUser();
  const ability = useMemo(() => (user ? defineAbilityFor(user) : null), [user]);

  useEffect(() => {
    let hasEnded = false;
    const endSession = async (reason: SessionEndReason) => {
      if (hasEnded) return;
      hasEnded = true;
      setIsLeaving(true);
      queryClient.clear();
      broadcastSessionEnd(reason);
      // Clears the HTTP-only cookies; a failure here must not keep the user on a protected page.
      await apiClient.post("/auth/logout").catch(() => undefined);
      leaveSession(reason);
    };
    const stopExpiry = onSessionExpired(() => void endSession("expired"));
    const stopChannel = subscribeToSessionEnd((reason) => {
      hasEnded = true;
      setIsLeaving(true);
      queryClient.clear();
      leaveSession(reason);
    });

    return () => {
      stopExpiry();
      stopChannel();
    };
  }, [queryClient]);

  const isSessionError = error instanceof ApiError && error.status === 401;

  if (isLeaving || isSessionError) return <AppSkeleton />;
  if (error && !user) {
    return (
      <main className="flex min-h-dvh items-center justify-center p-4">
        <QueryErrorState error={error} onRetry={() => refetch()} />
      </main>
    );
  }
  if (!user || !ability) return <AppSkeleton />;

  return <AbilityContext.Provider value={ability}>{children(user)}</AbilityContext.Provider>;
}
