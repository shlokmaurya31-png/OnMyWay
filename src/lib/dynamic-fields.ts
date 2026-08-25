/**
 * Shared shape for `Service.fieldsSchema`. Each entry describes one
 * category-specific field (e.g. "Class" for tutors, "Frequency" for
 * newspaper delivery). The booking form renders these dynamically; search
 * uses entries marked `filterable` to build category-aware filters against
 * `ProviderService.attributes`, which stores the provider's own values for
 * the same keys (e.g. which classes a tutor teaches).
 *
 * This is what makes the catalog extensible without a migration per
 * category — adding a new service category is just new rows + a
 * fieldsSchema, not new frontend code.
 */
export interface DynamicFieldDef {
  key: string;
  label: string;
  type: "select" | "multiselect" | "text" | "number" | "toggle" | "date" | "time";
  options?: string[];
  required?: boolean;
  filterable?: boolean;
  unit?: string;
}

export function parseFieldsSchema(value: unknown): DynamicFieldDef[] {
  if (!Array.isArray(value)) return [];
  return value as DynamicFieldDef[];
}
