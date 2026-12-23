"use client";

import { LogOutIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useLogout } from "@/features/auth/services/auth-queries";
import { leaveSession } from "@/features/auth/utils/leave-session";
import { broadcastSessionEnd } from "@/services/auth/session-channel";
import type { AdminUser } from "@/types/domain";
import { getInitials } from "@/utils/initials";

export function UserPanel({ user }: { user: AdminUser }) {
  const t = useTranslations("auth");
  const logout = useLogout();
  const isLoggingOut = logout.isPending || logout.isSuccess;

  const handleLogout = () => {
    logout.mutate(undefined, {
      onSuccess: () => {
        broadcastSessionEnd("logout");
        leaveSession("logout");
      },
    });
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2 overflow-hidden group-data-[collapsible=icon]:justify-center">
        <Avatar size="sm">
          <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
        </Avatar>
        <div className="min-w-0 group-data-[collapsible=icon]:hidden">
          <p className="truncate text-sm font-medium" title={user.email}>
            {user.name}
          </p>
          <p className="text-xs text-muted-foreground">{t("role")}</p>
        </div>
      </div>
      <Button variant="outline" size="sm" disabled={isLoggingOut} aria-label={t("logout")} onClick={handleLogout}>
        {isLoggingOut ? <Spinner /> : <LogOutIcon />}
        <span className="group-data-[collapsible=icon]:hidden">{isLoggingOut ? t("loggingOut") : t("logout")}</span>
      </Button>
      {logout.isError && (
        <p role="alert" className="text-xs text-destructive group-data-[collapsible=icon]:hidden">
          {t("logoutFailed")}
        </p>
      )}
    </div>
  );
}
