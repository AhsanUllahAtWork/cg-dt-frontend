import { useTranslations } from "next-intl";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { PatientStatus } from "@/types/domain";

const STATUS_CLASSES: Record<PatientStatus, string> = {
  Active: "bg-info/10 text-info",
  "Under Treatment": "bg-warning/10 text-warning",
  Recovered: "bg-success/10 text-success",
  Critical: "bg-destructive/10 text-destructive",
};

export function StatusBadge({ status }: { status: PatientStatus }) {
  const t = useTranslations("status");

  return (
    <Badge variant="outline" className={cn("border-transparent", STATUS_CLASSES[status])}>
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {t(status)}
    </Badge>
  );
}
