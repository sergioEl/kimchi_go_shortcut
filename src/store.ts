// src/store.ts
const shortcuts = new Map<string, string>();

// Seed with a few examples
shortcuts.set("design-system", "https://figma.com");
shortcuts.set("oncall", "https://pagerduty.com");
shortcuts.set("payroll", "https://workday.com");

export const store = {
  getAll: () => {
    return [...shortcuts.entries()]
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([name, url]) => ({ name, url }));
  },
  get: (name: string) => shortcuts.get(name),
  has: (name: string) => shortcuts.has(name),
  set: (name: string, url: string) => shortcuts.set(name, url)
};