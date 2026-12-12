'use client';

import { useState } from 'react';
import {
  ALLOWED_BILLING_CYCLES,
  BillingCycle,
  ServicePackage,
  validatePackageInput,
} from '@/types/service-package';

interface PackageFormProps {
  open: boolean;
  editingPackage: ServicePackage | null;
  onSuccess: (message: string) => void;
  onClose: () => void;
}

export default function PackageForm({
  open,
  editingPackage,
  onSuccess,
  onClose,
}: PackageFormProps) {
  const [name, setName] = useState(() => editingPackage?.name ?? '');
  const [category, setCategory] = useState(() => editingPackage?.category ?? '');
  const [price, setPrice] = useState(() =>
    editingPackage ? String(editingPackage.price) : '',
  );
  const [billingCycle, setBillingCycle] = useState<BillingCycle>(
    () => editingPackage?.billingCycle ?? 'One-time',
  );
  const [description, setDescription] = useState(
    () => editingPackage?.description ?? '',
  );
  const [isPublished, setIsPublished] = useState(
    () => editingPackage?.isPublished ?? false,
  );

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [bypassClientValidation, setBypassClientValidation] = useState(false);

  const [previousProps, setPreviousProps] = useState({ open, editingPackage });
  if (
    open &&
    (previousProps.open !== open ||
      previousProps.editingPackage !== editingPackage)
  ) {
    setPreviousProps({ open, editingPackage });
    if (editingPackage) {
      setName(editingPackage.name);
      setCategory(editingPackage.category);
      setPrice(String(editingPackage.price));
      setBillingCycle(editingPackage.billingCycle);
      setDescription(editingPackage.description);
      setIsPublished(editingPackage.isPublished);
    } else {
      setName('');
      setCategory('');
      setPrice('');
      setBillingCycle('One-time');
      setDescription('');
      setIsPublished(false);
    }
    setErrors({});
    setServerError(null);
  }

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setServerError(null);

    const payload = {
      name,
      category,
      price,
      billingCycle,
      description,
      isPublished,
    };

    if (!bypassClientValidation) {
      const check = validatePackageInput(payload);
      if (!check.valid) {
        setErrors(check.errors);
        return;
      }
    }

    setErrors({});
    setSubmitting(true);

    try {
      const url = editingPackage
        ? `/api/packages/${editingPackage.id}`
        : '/api/packages';
      const method = editingPackage ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'x-role': 'admin',
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.errors) {
          setErrors(data.errors);
        }
        setServerError(data.message || 'Server rejected the input.');
        return;
      }

      const actionLabel = editingPackage
        ? `Updated "${data.package.name}".`
        : `Created "${data.package.name}".`;

      onClose();
      onSuccess(actionLabel);
    } catch {
      setServerError('Network error while saving package.');
    } finally {
      setSubmitting(false);
    }
  }

  const numericPreviewPrice = Number(price);
  const displayPrice =
    Number.isFinite(numericPreviewPrice) && numericPreviewPrice > 0
      ? numericPreviewPrice.toLocaleString()
      : '0';

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#181715]/40 backdrop-blur-[2px]">
      <div
        role="dialog"
        aria-modal="true"
        className="flex h-full w-full max-w-xl flex-col border-l border-[#D8D2C7] bg-white shadow-2xl"
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-[#E2DDD3] bg-[#FAF9F6] px-6 py-4">
          <div>
            <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#C84B31]">
              {editingPackage ? 'Edit Entry' : 'New Entry'}
            </p>
            <h2 className="text-lg font-bold tracking-tight text-[#181715]">
              {editingPackage
                ? 'Modify Service Package'
                : 'Add Service Package'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="rounded-lg border border-[#D8D2C7] bg-white p-2 text-[#57534E] transition hover:border-[#181715] hover:text-[#181715]"
          >
            <svg
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18 18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form
          onSubmit={handleSubmit}
          className="flex flex-1 flex-col justify-between overflow-y-auto p-6"
        >
          <div className="space-y-5">
            {serverError && (
              <div className="flex items-center gap-2.5 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-medium text-[#991B1B]">
                <span className="h-2 w-2 shrink-0 rounded-full bg-[#DC2626]" />
                {serverError}
              </div>
            )}

            {/* Rate-Card Preview Ticket */}
            <div className="rounded-xl border border-dashed border-[#C9C1B4] bg-[#F6F4EF] p-4">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-mono uppercase tracking-wider text-[#78716C]">
                  Rate Card Preview
                </span>
                <span
                  className={`rounded-md border px-2 py-0.5 font-mono text-[11px] font-medium ${
                    isPublished
                      ? 'border-[#B8DEC9] bg-[#E7F3EC] text-[#1B5E3A]'
                      : 'border-[#FCD34D] bg-[#FEF3C7] text-[#92400E]'
                  }`}
                >
                  {isPublished ? 'PUBLISHED' : 'DRAFT'}
                </span>
              </div>
              <div className="mt-3 flex items-baseline justify-between gap-4 border-t border-[#E2DDD3] pt-3">
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-wide text-[#78716C]">
                    {category.trim() || 'Category'}
                  </span>
                  <h4 className="mt-0.5 font-semibold text-[#181715]">
                    {name.trim() || 'Untitled Service Package'}
                  </h4>
                </div>
                <div className="text-right font-mono tabular-nums">
                  <span className="text-xl font-bold text-[#181715]">
                    ${displayPrice}
                  </span>
                  <span className="block text-[11px] text-[#78716C]">
                    {billingCycle}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#181715]">
                  Package Name *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Fullstack MVP Sprint"
                  className="w-full rounded-lg border border-[#D8D2C7] bg-[#FAF9F6] px-3 py-2 text-sm text-[#181715] placeholder-[#A8A29E] transition focus:border-[#181715] focus:bg-white focus:outline-none"
                />
                {errors.name && (
                  <p className="mt-1 text-xs font-medium text-[#B91C1C]">
                    {errors.name}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#181715]">
                  Category *
                </label>
                <input
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="e.g., Web Development"
                  className="w-full rounded-lg border border-[#D8D2C7] bg-[#FAF9F6] px-3 py-2 text-sm text-[#181715] placeholder-[#A8A29E] transition focus:border-[#181715] focus:bg-white focus:outline-none"
                />
                {errors.category && (
                  <p className="mt-1 text-xs font-medium text-[#B91C1C]">
                    {errors.category}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#181715]">
                  Price (USD) *
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3 top-2 font-mono text-sm text-[#78716C]">
                    $
                  </span>
                  <input
                    type="number"
                    step="0.01"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="499.00"
                    className="w-full rounded-lg border border-[#D8D2C7] bg-[#FAF9F6] py-2 pl-7 pr-3 font-mono text-sm tabular-nums text-[#181715] placeholder-[#A8A29E] transition focus:border-[#181715] focus:bg-white focus:outline-none"
                  />
                </div>
                {errors.price && (
                  <p className="mt-1 text-xs font-medium text-[#B91C1C]">
                    {errors.price}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#181715]">
                  Billing Cycle *
                </label>
                <select
                  value={billingCycle}
                  onChange={(e) =>
                    setBillingCycle(e.target.value as BillingCycle)
                  }
                  className="w-full rounded-lg border border-[#D8D2C7] bg-[#FAF9F6] px-3 py-2 text-sm text-[#181715] transition focus:border-[#181715] focus:bg-white focus:outline-none"
                >
                  {ALLOWED_BILLING_CYCLES.map((cycle) => (
                    <option key={cycle} value={cycle}>
                      {cycle}
                    </option>
                  ))}
                </select>
                {errors.billingCycle && (
                  <p className="mt-1 text-xs font-medium text-[#B91C1C]">
                    {errors.billingCycle}
                  </p>
                )}
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-xs font-semibold text-[#181715]">
                  Deliverables & Scope *
                </label>
                <span className="font-mono text-[11px] tabular-nums text-[#78716C]">
                  {description.trim().length}/300
                </span>
              </div>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Outline key deliverables included in this package (10–300 characters)..."
                className="w-full rounded-lg border border-[#D8D2C7] bg-[#FAF9F6] px-3 py-2 text-sm text-[#181715] placeholder-[#A8A29E] transition focus:border-[#181715] focus:bg-white focus:outline-none"
              />
              {errors.description && (
                <p className="mt-1 text-xs font-medium text-[#B91C1C]">
                  {errors.description}
                </p>
              )}
            </div>

            {/* Publish Toggle */}
            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[#E2DDD3] bg-[#FAF9F6] p-4 transition hover:border-[#181715]">
              <div>
                <p className="text-sm font-semibold text-[#181715]">
                  Publish to Public Catalogue
                </p>
                <p className="text-xs text-[#57534E]">
                  Make this package and its pricing visible to clients
                  immediately.
                </p>
              </div>
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                className="h-4 w-4 rounded border-[#D8D2C7] accent-[#C84B31]"
              />
            </label>

            {/* QA / Server Validation Test Switch */}
            <label className="flex cursor-pointer items-center gap-2 text-xs text-[#78716C] hover:text-[#181715]">
              <input
                type="checkbox"
                checked={bypassClientValidation}
                onChange={(e) => setBypassClientValidation(e.target.checked)}
                className="rounded border-[#D8D2C7] accent-[#181715]"
              />
              Bypass client validation (test API server-side rejection)
            </label>
          </div>

          {/* Drawer Footer */}
          <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-[#E2DDD3] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[#D8D2C7] bg-white px-4 py-2 text-xs font-semibold text-[#181715] transition hover:bg-[#F6F4EF]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-[#C84B31] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#B03E26] disabled:opacity-50"
            >
              {submitting
                ? 'Saving...'
                : editingPackage
                ? 'Save Changes'
                : 'Create Package'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}