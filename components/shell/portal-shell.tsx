"use client";

import { useTranslations } from "next-intl";
import { Suspense, type ReactNode } from "react";

import { AppLogo } from "@/components/shell/app-logo";
import { NavLinks } from "@/components/shell/nav-links";
import { SectionQueryRecorder } from "@/components/shell/section-query-recorder";
import { LanguageMenu } from "@/components/shell/language-menu";
import { ThemeMenu } from "@/components/shell/theme-menu";
import { UserPanel } from "@/components/shell/user-panel";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { SessionGuard } from "@/features/auth/components/session-guard";

/** Collapsible sidebar on desktop; drawer with a sticky header below 768px. */
export function PortalShell({ children }: { children: ReactNode }) {
  const t = useTranslations();

  return (
    <SessionGuard>
      {(user) => (
        <SidebarProvider>
          <Suspense>
            <SectionQueryRecorder />
          </Suspense>
          <Sidebar collapsible="icon">
            <SidebarHeader>
              <div className="flex items-center gap-2 overflow-hidden">
                <AppLogo />
                <span className="truncate font-semibold group-data-[collapsible=icon]:hidden">{t("app.name")}</span>
              </div>
            </SidebarHeader>
            <SidebarContent>
              <SidebarGroup>
                <Suspense>
                  <NavLinks />
                </Suspense>
              </SidebarGroup>
            </SidebarContent>
            <SidebarFooter>
              <UserPanel user={user} />
            </SidebarFooter>
          </Sidebar>
          <SidebarInset className="min-w-0">
            <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-2 border-b bg-background/95 px-4 backdrop-blur">
              <SidebarTrigger aria-label={t("nav.toggle")} />
              <span className="font-semibold md:hidden">{t("app.name")}</span>
              <div className="ml-auto">
                <LanguageMenu />
                <ThemeMenu />
              </div>
            </header>
            <div className="flex w-full flex-col gap-6 p-4 md:p-6">{children}</div>
          </SidebarInset>
        </SidebarProvider>
      )}
    </SessionGuard>
  );
}
