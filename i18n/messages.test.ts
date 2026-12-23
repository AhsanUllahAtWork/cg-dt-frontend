import { describe, expect, it } from "vitest";

import en from "@/messages/en.json";
import es from "@/messages/es.json";

/** Maps each message key to the sorted names of the arguments it expects. */
function describeMessages(node: object, prefix = ""): Record<string, string[]> {
  return Object.entries(node).reduce<Record<string, string[]>>((result, [key, value]) => {
    const path = `${prefix}${key}`;
    if (typeof value !== "string") return { ...result, ...describeMessages(value, `${path}.`) };
    const names = [...value.matchAll(/\{(\w+)(?=[,}])/g)].map((match) => match[1]);
    return { ...result, [path]: [...new Set(names)].sort() };
  }, {});
}

describe("Spanish messages", () => {
  it("has the same keys and arguments as English", () => {
    expect(describeMessages(es)).toEqual(describeMessages(en));
  });
});
