"use client";

import { ChevronDownIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { DEMO_CREDENTIALS } from "@/features/auth/constants/demo-credentials";

export function DemoCredentials({ onUse }: { onUse: (credentials: typeof DEMO_CREDENTIALS) => void }) {
  const t = useTranslations("auth");

  return (
    <Collapsible className="rounded-lg border bg-muted/40 p-2">
      <CollapsibleTrigger
        render={<Button type="button" variant="ghost" size="sm" className="w-full justify-between" />}
      >
        {t("demoTitle")}
        <ChevronDownIcon />
      </CollapsibleTrigger>
      <CollapsibleContent className="flex flex-col gap-2 p-2 text-sm">
        <code className="break-all">{DEMO_CREDENTIALS.email}</code>
        <code className="break-all">{DEMO_CREDENTIALS.password}</code>
        <Button type="button" variant="outline" size="sm" onClick={() => onUse(DEMO_CREDENTIALS)}>
          {t("demoFill")}
        </Button>
      </CollapsibleContent>
    </Collapsible>
  );
}
