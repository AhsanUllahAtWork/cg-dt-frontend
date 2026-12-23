"use client";

import NumberFlow from "@number-flow/react";
import { useFormatter, useLocale } from "next-intl";
import { useEffect, useState } from "react";

const TIMING = { duration: 600, easing: "cubic-bezier(0.23, 1, 0.32, 1)" };

/**
 * Rolls digits up from zero on first render, then from the old value to the new one.
 *
 * @remarks Respects the reduced-motion preference.
 */
export function AnimatedNumber({ value }: { value: number }) {
  const format = useFormatter();
  const locale = useLocale();
  const [shownValue, setShownValue] = useState(0);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setShownValue(value));
    return () => window.cancelAnimationFrame(frame);
  }, [value]);

  return (
    <>
      {/* The rolling digits are separate nodes, which screen readers would read one by one. */}
      <span aria-hidden>
        <NumberFlow value={shownValue} locales={locale} transformTiming={TIMING} spinTiming={TIMING} />
      </span>
      <span className="sr-only">{format.number(value)}</span>
    </>
  );
}
