'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import ConfirmModal from '@/components/ConfirmModal';
import PackageForm from '@/components/PackageForm';
import { ServicePackage } from '@/types/service-package';

type Role = 'admin' | 'public';
type StatusFilter = 'all' | 'published' | 'draft';

export default function HomePage() {
  const [role, setRole] = useState<Role>('admin');
  const [packages, setPackages] = useState<ServicePackage[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedCategory, setSelectedCategory] = useState('All');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingPackage, setEditingPackage] = useState<ServicePackage | null>(
    null
  );
  const [deleteTarget, setDeleteTarget] = useState<ServicePackage | null>(null);
  const [previewPackage, setPreviewPackage] = useState<ServicePackage | null>(
    null
  );

  const [toast, setToast] = useState<{
    message: string;
    type: 'success' | 'info';
  } | null>(null);

  const showToast = (message: string, type: 'success' | 'info' = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3200);
  };

  const fetchPackages = useCallback(async (activeRole: Role) => {
    setLoading(true);
    try {
      const res = await fetch('/api/packages', {
        headers: activeRole === 'admin' ? { 'x-role': 'admin' } : {},
        cache: 'no-store',
      });
      const data = await res.json();
      setPackages(data.packages ?? []);
    } catch {
      showToast('Failed to load service packages.', 'info');
    } finally {
      setLoading(false);
    }
  }, []);


  useEffect(() => {
    const fetchTimeout = setTimeout(() => {
      fetchPackages(role);
    }, 0);

    return () => clearTimeout(fetchTimeout);
  }, [role, fetchPackages]);

  async function handleTogglePublish(pkg: ServicePackage) {
    const nextState = !pkg.isPublished;
    const res = await fetch(`/api/packages/${pkg.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'x-role': role,
      },
      body: JSON.stringify({ isPublished: nextState }),
    });

    const data = await res.json();
    if (!res.ok) {
      showToast(data.message || 'Action blocked.', 'info');
      return;
    }

    showToast(
      nextState
        ? `Published "${pkg.name}" ($${pkg.price.toLocaleString()})`
        : `Moved "${pkg.name}" back to Drafts`
    );
    fetchPackages(role);
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setDeleteTarget(null);

    const res = await fetch(`/api/packages/${target.id}`, {
      method: 'DELETE',
      headers: {
        'x-role': role,
      },
    });

    const data = await res.json();
    if (!res.ok) {
      showToast(data.message || 'Delete blocked.', 'info');
      return;
    }

    if (editingPackage?.id === target.id) {
      setEditingPackage(null);
      setDrawerOpen(false);
    }
    showToast(`Deleted "${target.name}"`);
    fetchPackages(role);
  }

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(packages.map((pkg) => pkg.category)))],
    [packages]
  );

  const visiblePackages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return packages.filter((pkg) => {
      const matchesCat =
        selectedCategory === 'All' || pkg.category === selectedCategory;
      const matchesStatus =
        role === 'public' ||
        statusFilter === 'all' ||
        (statusFilter === 'published' && pkg.isPublished) ||
        (statusFilter === 'draft' && !pkg.isPublished);
      const matchesQuery =
        !q ||
        pkg.name.toLowerCase().includes(q) ||
        pkg.category.toLowerCase().includes(q) ||
        pkg.description.toLowerCase().includes(q);
      return matchesCat && matchesStatus && matchesQuery;
    });
  }, [packages, selectedCategory, statusFilter, searchQuery, role]);

  const stats = useMemo(() => {
    const total = packages.length;
    const published = packages.filter((p) => p.isPublished).length;
    const drafts = total - published;
    const avgPrice =
      total > 0
        ? Math.round(packages.reduce((acc, p) => acc + p.price, 0) / total)
        : 0;
    return { total, published, drafts, avgPrice };
  }, [packages]);

  return (
    <div className="min-h-screen bg-[#F6F4EF] text-[#181715] selection:bg-[#C84B31]/20">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-[#E2DDD3] bg-[#F6F4EF]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#181715] text-white">
              <span className="font-mono text-sm font-bold tracking-tighter">
                CS<span className="text-[#C84B31]">.</span>
              </span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-bold tracking-tight text-[#181715]">
                  Creare Studio
                </h1>
                <span className="rounded border border-[#D8D2C7] bg-white px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase text-[#57534E]">
                  Rate Card
                </span>
              </div>
              <p className="text-xs text-[#57534E]">
                Service Catalogue & Pricing Manager
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Segmented Role Switcher */}
            <div className="flex items-center rounded-lg border border-[#D8D2C7] bg-[#EAE6DD] p-1">
              <button
                type="button"
                onClick={() => setRole('admin')}
                className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                  role === 'admin'
                    ? 'bg-white text-[#181715] shadow-xs'
                    : 'text-[#57534E] hover:text-[#181715]'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    role === 'admin' ? 'bg-[#C84B31]' : 'bg-[#A8A29E]'
                  }`}
                />
                Studio Admin
              </button>
              <button
                type="button"
                onClick={() => setRole('public')}
                className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                  role === 'public'
                    ? 'bg-white text-[#181715] shadow-xs'
                    : 'text-[#57534E] hover:text-[#181715]'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    role === 'public' ? 'bg-[#1B5E3A]' : 'bg-[#A8A29E]'
                  }`}
                />
                Public Catalogue
              </button>
            </div>

            {role === 'admin' && (
              <button
                type="button"
                onClick={() => {
                  setEditingPackage(null);
                  setDrawerOpen(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#C84B31] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#B03E26]"
              >
                <svg
                  className="h-3.5 w-3.5"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={2.4}
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 4.5v15m7.5-7.5h-15"
                  />
                </svg>
                New Package
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        {role === 'admin' ? (
          /* Admin Ledger Strip */
          <section className="grid grid-cols-2 overflow-hidden rounded-xl border border-[#E2DDD3] bg-white sm:grid-cols-4">
            <div className="border-b border-r border-[#E2DDD3] p-4 sm:border-b-0">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#78716C]">
                Total Packages
              </p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#181715]">
                {stats.total}
              </p>
            </div>
            <div className="border-b border-[#E2DDD3] p-4 sm:border-b-0 sm:border-r">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#78716C]">
                Published Live
              </p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#1B5E3A]">
                {stats.published}
              </p>
            </div>
            <div className="border-r border-[#E2DDD3] p-4">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#78716C]">
                Unpublished Drafts
              </p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#B45309]">
                {stats.drafts}
              </p>
            </div>
            <div className="p-4">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#78716C]">
                Average Rate
              </p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#181715]">
                ${stats.avgPrice.toLocaleString()}
              </p>
            </div>
          </section>
        ) : (
          /* Public Storefront Editorial Banner */
          <section className="rounded-xl border border-[#E2DDD3] border-l-4 border-l-[#C84B31] bg-white px-6 py-7 sm:px-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-md border border-[#B8DEC9] bg-[#E7F3EC] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#1B5E3A]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#1B5E3A]" />
                LIVE RATE CARD
              </span>
              <span className="font-mono text-xs text-[#78716C]">
                {visiblePackages.length} published offering
                {visiblePackages.length === 1 ? '' : 's'}
              </span>
            </div>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-[#181715] sm:text-3xl">
              Fixed-scope studio services & pricing
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#57534E]">
              Client-facing catalogue view. Unpublished drafts and editing
              endpoints are restricted at the API layer.
            </p>
          </section>
        )}

        {/* Filter & Search Toolbar */}
        <section className="flex flex-col gap-3 rounded-xl border border-[#E2DDD3] bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {role === 'admin' && (
              <div className="mr-1 flex rounded-lg border border-[#E2DDD3] bg-[#F6F4EF] p-0.5 text-xs">
                {(['all', 'published', 'draft'] as StatusFilter[]).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`rounded-md px-2.5 py-1 font-medium capitalize transition ${
                      statusFilter === st
                        ? 'bg-[#181715] text-white'
                        : 'text-[#57534E] hover:text-[#181715]'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            )}

            <div className="flex flex-wrap gap-1.5">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                    selectedCategory === cat
                      ? 'bg-[#C84B31] text-white'
                      : 'border border-[#E2DDD3] bg-[#FAF9F6] text-[#57534E] hover:border-[#181715] hover:text-[#181715]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Search Input */}
          <div className="relative w-full sm:w-64">
            <svg
              className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#78716C]"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z"
              />
            </svg>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter packages..."
              className="w-full rounded-lg border border-[#D8D2C7] bg-[#FAF9F6] py-1.5 pl-9 pr-3 text-xs text-[#181715] placeholder-[#A8A29E] transition focus:border-[#181715] focus:bg-white focus:outline-none"
            />
          </div>
        </section>

        {/* Catalogue Grid */}
        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-60 animate-pulse rounded-xl border border-[#E2DDD3] bg-white p-6"
              />
            ))}
          </div>
        ) : visiblePackages.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#C9C1B4] bg-white/70 px-6 py-16 text-center">
            <h3 className="text-base font-bold text-[#181715]">
              {packages.length === 0
                ? role === 'admin'
                  ? 'No service packages in the catalogue'
                  : 'No published packages available'
                : 'No packages match your current filters'}
            </h3>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-[#57534E]">
              {packages.length === 0
                ? role === 'admin'
                  ? 'Click "New Package" above to create a service offering and publish its price.'
                  : 'Switch to Studio Admin mode to publish draft packages or add new offerings.'
                : 'Clear your search query or switch back to all categories.'}
            </p>
            {packages.length > 0 ? (
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All');
                  setStatusFilter('all');
                  setSearchQuery('');
                }}
                className="mt-5 rounded-lg border border-[#D8D2C7] bg-white px-4 py-2 text-xs font-semibold text-[#181715] transition hover:border-[#181715]"
              >
                Reset Filters
              </button>
            ) : (
              role === 'admin' && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingPackage(null);
                    setDrawerOpen(true);
                  }}
                  className="mt-5 rounded-lg bg-[#C84B31] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#B03E26]"
                >
                  Create First Package
                </button>
              )
            )}
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visiblePackages.map((pkg) => (
              <article
                key={pkg.id}
                className="flex flex-col justify-between rounded-xl border border-[#E2DDD3] bg-white p-6 transition duration-150 hover:border-[#181715]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#78716C]">
                      {pkg.category}
                    </span>

                    {role === 'admin' ? (
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 font-mono text-[11px] font-medium ${
                          pkg.isPublished
                            ? 'border-[#B8DEC9] bg-[#E7F3EC] text-[#1B5E3A]'
                            : 'border-[#FCD34D] bg-[#FEF3C7] text-[#92400E]'
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            pkg.isPublished ? 'bg-[#1B5E3A]' : 'bg-[#B45309]'
                          }`}
                        />
                        {pkg.isPublished ? 'PUBLISHED' : 'DRAFT'}
                      </span>
                    ) : (
                      <span className="font-mono text-[11px] text-[#78716C]">
                        {pkg.billingCycle}
                      </span>
                    )}
                  </div>

                  <h3 className="mt-3 text-lg font-bold tracking-tight text-[#181715]">
                    {pkg.name}
                  </h3>

                  <div className="mt-3 flex items-baseline gap-1.5 border-b border-[#EFECE6] pb-4 font-mono tabular-nums">
                    <span className="text-3xl font-bold tracking-tight text-[#181715]">
                      ${pkg.price.toLocaleString()}
                    </span>
                    <span className="text-xs text-[#78716C]">
                      / {pkg.billingCycle.toLowerCase()}
                    </span>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-[#57534E]">
                    {pkg.description}
                  </p>
                </div>

                {role === 'admin' ? (
                  <div className="mt-6 flex items-center gap-2 border-t border-[#EFECE6] pt-4">
                    <button
                      type="button"
                      onClick={() => handleTogglePublish(pkg)}
                      className={`flex-1 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                        pkg.isPublished
                          ? 'border border-[#D8D2C7] bg-[#FAF9F6] text-[#181715] hover:bg-[#EFECE6]'
                          : 'bg-[#1B5E3A] text-white hover:bg-[#15492D]'
                      }`}
                    >
                      {pkg.isPublished ? 'Unpublish' : 'Publish Price'}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setEditingPackage(pkg);
                        setDrawerOpen(true);
                      }}
                      title="Edit package"
                      className="rounded-lg border border-[#D8D2C7] bg-white p-2 text-[#57534E] transition hover:border-[#181715] hover:text-[#181715]"
                    >
                      <svg
                        className="h-4 w-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth={1.8}
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125"
                        />
                      </svg>
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeleteTarget(pkg)}
                      title="Delete package"
                      className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] p-2 text-[#B91C1C] transition hover:bg-[#FEE2E2]"
                    >
                      <svg
                        className="h-4 w-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth={1.8}
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0"
                        />
                      </svg>
                    </button>
                  </div>
                ) : (
                  <div className="mt-6 border-t border-[#EFECE6] pt-4">
                    <button
                      type="button"
                      onClick={() => setPreviewPackage(pkg)}
                      className="w-full rounded-lg border border-[#181715] bg-[#181715] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#C84B31] hover:border-[#C84B31]"
                    >
                      Inspect Scope
                    </button>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </main>

      {/* Slide-Over Create / Edit Drawer */}
      <PackageForm
        open={drawerOpen}
        editingPackage={editingPackage}
        onSuccess={(msg) => {
          showToast(msg, 'success');
          fetchPackages(role);
        }}
        onClose={() => {
          setDrawerOpen(false);
          setEditingPackage(null);
        }}
      />

      {/* Custom Delete Confirmation Modal */}
      <ConfirmModal
        open={Boolean(deleteTarget)}
        title={`Delete "${deleteTarget?.name ?? ''}"?`}
        description="This package and its published pricing will be permanently removed from storage."
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      {/* Public Storefront Package Scope Modal */}
      {previewPackage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#181715]/45 p-4 backdrop-blur-[2px]">
          <div
            role="dialog"
            aria-modal="true"
            className="w-full max-w-lg rounded-xl border border-[#D8D2C7] bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-medium uppercase tracking-wider text-[#C84B31]">
                {previewPackage.category}
              </span>
              <button
                type="button"
                onClick={() => setPreviewPackage(null)}
                className="rounded-lg border border-[#E2DDD3] px-2 py-1 text-xs text-[#57534E] hover:border-[#181715] hover:text-[#181715]"
              >
                ✕
              </button>
            </div>

            <h3 className="mt-3 text-xl font-bold tracking-tight text-[#181715]">
              {previewPackage.name}
            </h3>

            <div className="mt-2 flex items-baseline gap-2 font-mono tabular-nums">
              <span className="text-3xl font-bold text-[#181715]">
                ${previewPackage.price.toLocaleString()}
              </span>
              <span className="text-xs text-[#78716C]">
                • {previewPackage.billingCycle} billing
              </span>
            </div>

            <div className="mt-5 rounded-lg border border-[#E2DDD3] bg-[#F6F4EF] p-4">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#78716C]">
                Included Deliverables
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[#181715]">
                {previewPackage.description}
              </p>
            </div>

            <div className="mt-6 flex items-center justify-between gap-3">
              <span className="font-mono text-[11px] text-[#78716C]">
                Simulated rate card • No checkout
              </span>
              <button
                type="button"
                onClick={() => setPreviewPackage(null)}
                className="rounded-lg bg-[#181715] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#C84B31]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-lg border border-[#181715] bg-[#181715] px-4 py-3 text-xs font-medium text-[#F6F4EF] shadow-xl">
          <span
            className={`h-2 w-2 rounded-full ${
              toast.type === 'success' ? 'bg-[#4ADE80]' : 'bg-[#FBBF24]'
            }`}
          />
          {toast.message}
        </div>
      )}
    </div>
  );
}