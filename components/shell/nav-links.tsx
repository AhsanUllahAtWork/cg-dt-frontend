"use client";

import { LayoutDashboardIcon, StethoscopeIcon, UsersIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";

import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from "@/components/ui/sidebar";
import { APPLICATION_PATHS } from "@/config/application-paths";
import { useSectionHref } from "@/lib/section-memory";

const NAV_ITEMS = [
  { key: "dashboard", href: APPLICATION_PATHS.dashboard, icon: LayoutDashboardIcon },
  { key: "doctors", href: APPLICATION_PATHS.doctors, icon: StethoscopeIcon },
  { key: "patients", href: APPLICATION_PATHS.patients, icon: UsersIcon },
] as const;

export function NavLinks() {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const toSectionHref = useSectionHref();
  const { setOpenMobile } = useSidebar();

  // Nested routes such as /doctors/[id] keep their section highlighted.
  const activeIndex = NAV_ITEMS.findIndex(({ href }) => pathname === href || pathname.startsWith(`${href}/`));

  return (
    <nav aria-label={t("label")} className="relative">
      {activeIndex >= 0 && (
        <span
          aria-hidden
          className="absolute inset-x-0 top-0 h-8 rounded-md bg-sidebar-accent transition-transform duration-200 ease-[cubic-bezier(0.77,0,0.175,1)] motion-reduce:transition-none"
          // Each item is 2rem tall with a 0.25rem gap.
          style={{ transform: `translateY(${activeIndex * 2.25}rem)` }}
        />
      )}
      <SidebarMenu className="relative">
        {NAV_ITEMS.map(({ key, href, icon: Icon }, index) => {
          const isActive = index === activeIndex;
          return (
            <SidebarMenuItem key={key}>
              <SidebarMenuButton
                isActive={isActive}
                className="data-active:bg-transparent"
                tooltip={t(key)}
                render={
                  <Link
                    href={toSectionHref(href)}
                    aria-current={isActive ? "page" : undefined}
                    onClick={() => setOpenMobile(false)}
                  />
                }
              >
                <Icon />
                <span>{t(key)}</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          );
        })}
      </SidebarMenu>
    </nav>
  );
}
