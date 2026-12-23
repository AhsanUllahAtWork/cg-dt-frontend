import { PortalShell } from "@/components/shell/portal-shell";

export default function PortalLayout({ children }: LayoutProps<"/">) {
  return <PortalShell>{children}</PortalShell>;
}
