import { useFormatter, useTranslations } from "next-intl";

/** Ranked single-hue bars with counts and shares; readable at any width without a chart library. */
export function BarList({ entries }: { entries: { label: string; count: number }[] }) {
  const t = useTranslations("dashboard");
  const format = useFormatter();
  const total = entries.reduce((sum, entry) => sum + entry.count, 0);
  const largest = Math.max(...entries.map((entry) => entry.count), 1);

  return (
    <ul className="flex flex-col gap-3">
      {entries.map((entry) => (
        <li key={entry.label} className="flex flex-col gap-1 text-sm">
          <div className="flex justify-between gap-3">
            <span className="truncate" title={entry.label}>
              {entry.label}
            </span>
            <span className="shrink-0 text-muted-foreground">
              {t("share", {
                count: entry.count,
                percent: format.number(total ? entry.count / total : 0, { style: "percent" }),
              })}
            </span>
          </div>
          <div aria-hidden className="h-2 rounded-full bg-muted">
            <div
              className="h-2 origin-left rounded-full bg-chart-1 motion-safe:animate-grow-x"
              style={{ width: `${(entry.count / largest) * 100}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
