export type BillingCycle = "One-time" | "Monthly" | "Yearly";

export const ALLOWED_BILLING_CYCLES: BillingCycle[] = [
  "One-time",
  "Monthly",
  "Yearly",
];

export interface ServicePackage {
  id: string;
  name: string;
  category: string;
  price: number;
  billingCycle: BillingCycle;
  description: string;
  isPublished: boolean;
  updatedAt: string;
}

export interface PackageInput {
  name?: unknown;
  category?: unknown;
  price?: unknown;
  billingCycle?: unknown;
  description?: unknown;
  isPublished?: unknown;
}

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
  sanitized?: {
    name: string;
    category: string;
    price: number;
    billingCycle: BillingCycle;
    description: string;
    isPublished: boolean;
  };
}

export function validatePackageInput(input: PackageInput): ValidationResult {
  const errors: Record<string, string> = {};

  const name = typeof input.name === "string" ? input.name.trim() : "";
  const category =
    typeof input.category === "string" ? input.category.trim() : "";
  const description =
    typeof input.description === "string" ? input.description.trim() : "";
  const billingCycle = input.billingCycle as BillingCycle;
  const price =
    typeof input.price === "number"
      ? input.price
      : typeof input.price === "string" && input.price.trim() !== ""
        ? Number(input.price)
        : NaN;

  if (name.length < 3 || name.length > 80) {
    errors.name = "Package name must be between 3 and 80 characters.";
  }

  if (category.length < 2 || category.length > 40) {
    errors.category = "Category must be between 2 and 40 characters.";
  }

  if (!Number.isFinite(price) || price <= 0 || price > 1000000) {
    errors.price = "Price must be a valid number greater than 0.";
  }

  if (!ALLOWED_BILLING_CYCLES.includes(billingCycle)) {
    errors.billingCycle = "Select a valid billing cycle.";
  }

  if (description.length < 10 || description.length > 300) {
    errors.description = "Description must be between 10 and 300 characters.";
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: {},
    sanitized: {
      name,
      category,
      price: Math.round(price * 100) / 100,
      billingCycle,
      description,
      isPublished: Boolean(input.isPublished),
    },
  };
}
