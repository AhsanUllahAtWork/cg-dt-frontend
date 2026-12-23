"use client";

import { ArrowLeftIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";

interface BackButtonProps {
  /** Where to go when there is no earlier page in the app, such as after opening a shared link. */
  fallbackHref: string;
}

export function BackButton({ fallbackHref }: BackButtonProps) {
  const t = useTranslations("common");
  const router = useRouter();

  const handleClick = () => {
    // Unlike history.length, canGoBack ignores entries from other sites.
    if (window.navigation?.canGoBack) router.back();
    else router.push(fallbackHref);
  };

  return (
    <Button variant="outline" size="icon-sm" aria-label={t("back")} onClick={handleClick}>
      <ArrowLeftIcon />
    </Button>
  );
}
