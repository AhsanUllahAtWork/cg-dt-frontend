"use client";

import { SearchIcon, XIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";

import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";

const SEARCH_DEBOUNCE_MS = 350;

interface SearchInputProps {
  value: string;
  placeholder: string;
  onSearch: (value: string) => void;
}

/** Keeps keystrokes in local state so the list re-renders only after typing settles. */
export function SearchInput({ value, placeholder, onSearch }: SearchInputProps) {
  const t = useTranslations("filters");
  const [draft, setDraft] = useState(value);
  const [syncedValue, setSyncedValue] = useState(value);
  const timer = useRef<number | undefined>(undefined);

  // Adopt outside changes (reset, back button) without clobbering what is being typed.
  if (value !== syncedValue) {
    setSyncedValue(value);
    if (value !== draft.trim()) setDraft(value);
  }

  useEffect(() => () => window.clearTimeout(timer.current), [value]);

  const handleChange = (next: string) => {
    setDraft(next);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => onSearch(next.trim()), SEARCH_DEBOUNCE_MS);
  };

  const handleClear = () => {
    window.clearTimeout(timer.current);
    setDraft("");
    onSearch("");
  };

  return (
    <InputGroup>
      <InputGroupAddon>
        <SearchIcon />
      </InputGroupAddon>
      <InputGroupInput
        type="text"
        role="searchbox"
        aria-label={t("search")}
        placeholder={placeholder}
        value={draft}
        onChange={(event) => handleChange(event.target.value)}
      />
      {draft && (
        <InputGroupAddon align="inline-end">
          <InputGroupButton size="icon-xs" aria-label={t("clearSearch")} onClick={handleClear}>
            <XIcon />
          </InputGroupButton>
        </InputGroupAddon>
      )}
    </InputGroup>
  );
}
