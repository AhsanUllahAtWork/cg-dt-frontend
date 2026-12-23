import type { ReactNode } from "react";

import { Badge } from "@/components/ui/badge";

interface PageHeaderProps {
  title: string;
  countLabel?: string;
  actions?: ReactNode;
}

export function PageHeader({ title, countLabel, actions }: PageHeaderProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {countLabel && <Badge variant="secondary">{countLabel}</Badge>}
      </div>
      {actions}
    </div>
  );
}
