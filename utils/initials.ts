const TITLE_PATTERN = /^(dr|prof|mr|mrs|ms)\.?$/i;

/** Up to two initials, skipping titles such as "Dr.". */
export function getInitials(name: string): string {
  const words = name.split(/\s+/).filter((word) => word && !TITLE_PATTERN.test(word));
  const chosen = words.length > 1 ? [words[0], words[words.length - 1]] : words;
  return chosen.map((word) => Array.from(word)[0]?.toUpperCase()).join("");
}
