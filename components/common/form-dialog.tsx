"use client";

import { useTranslations } from "next-intl";
import { useState, type ReactNode } from "react";

import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";

interface FormDialogProps {
  title: string;
  description: string;
  formId: string;
  submitLabel: string;
  isDirty: boolean;
  isPending: boolean;
  isSubmitDisabled?: boolean;
  onClose: () => void;
  children: ReactNode;
}

/** Modal form that asks before discarding edits and cannot be double-submitted. */
export function FormDialog({
  title,
  description,
  formId,
  submitLabel,
  isDirty,
  isPending,
  isSubmitDisabled = false,
  onClose,
  children,
}: FormDialogProps) {
  const t = useTranslations();
  const [isConfirmingDiscard, setIsConfirmingDiscard] = useState(false);

  const handleRequestClose = () => {
    if (isPending) return;
    if (isDirty) setIsConfirmingDiscard(true);
    else onClose();
  };

  return (
    <Dialog open onOpenChange={(isOpen) => !isOpen && handleRequestClose()}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="pr-8 break-words">{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {children}
        <DialogFooter>
          <Button type="button" variant="outline" disabled={isPending} onClick={handleRequestClose}>
            {t("common.cancel")}
          </Button>
          <Button type="submit" form={formId} disabled={isPending || isSubmitDisabled}>
            {isPending && <Spinner data-icon="inline-start" />}
            {isPending ? t("common.saving") : submitLabel}
          </Button>
        </DialogFooter>
        {isConfirmingDiscard && (
          <ConfirmDialog
            title={t("discard.title")}
            description={t("discard.body")}
            confirmLabel={t("discard.confirm")}
            cancelLabel={t("discard.keep")}
            onConfirm={onClose}
            onCancel={() => setIsConfirmingDiscard(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
