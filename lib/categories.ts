export const categories = [
  "Taxation",
  "Electoral Reform",
  "Transportation",
  "Housing",
  "Tech/Society",
  "Environment",
  "Health",
  "Education",
  "Government Reform",
  "Animal Control",
  "Water/Agriculture",
  "Social Policy",
  "Other"
] as const;

export type Category = (typeof categories)[number];

const categorySet = new Set<string>(categories);

export function isCategory(value: string): value is Category {
  return categorySet.has(value);
}

export function coerceCategory(value: string | null | undefined): Category {
  if (!value) {
    return "Other";
  }

  return isCategory(value) ? value : "Other";
}
