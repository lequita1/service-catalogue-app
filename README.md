# Creare Studio — Service Catalogue Prototype (FS-018)

A standalone fullstack prototype for managing service packages and publishing fixed-scope pricing, built for a simulated studio environment with role-separated views, dual-layer input validation, and persistent local storage.

---

## Overview

This application enables a studio administrator to create, edit, delete, and publish service packages and prices end-to-end—from the browser UI, through Next.js App Router API endpoints, to local JSON disk storage—while restricting draft visibility and mutating actions for public clients.

---

## Key Features

- **Studio Admin Dashboard:** Live metrics ledger (Total Packages, Published Live, Unpublished Drafts, Average Rate), status filters (`All`, `Published`, `Draft`), category chips, and instant search filtering.
- **Slide-Over Package Editor with Live Preview:** Create or edit packages in a drawer featuring a real-time rate-card preview ticket, description character counter (`10–300` characters), and a QA switch to bypass client checks and verify server-side validation rejection.
- **One-Click Price Publishing:** Toggle packages between `Draft` and `Published` states with immediate disk persistence and toast notifications.
- **Public Catalogue Storefront:** Read-only client view displaying only published packages alongside a deliverables inspection modal.
- **Resilient Edge-Case States:** Custom confirmation modal before deleting packages and dedicated empty-state views when no packages are published or match active filters.

---

## Tech Stack

- **Frontend:** Next.js (App Router), React, TypeScript, Tailwind CSS
- **Backend API:** Next.js Route Handlers (`/api/packages` and `/api/packages/[id]`)
- **Persistence:** Local JSON file storage (`data/packages.json`) via Node.js `fs/promises` with automatic synthetic seeding
- **Tooling & Version Control:** ESLint, npm, Git, and GitHub

---

## Project Structure

```text
service-catalogue-app/
├── data/
│   └── packages.json                  # Auto-generated persistent store (seeded on first run)
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── packages/
│   │   │       ├── route.ts           # GET (list/filter by role) & POST (create)
│   │   │       └── [id]/
│   │   │           └── route.ts       # PUT (update), PATCH (publish/unpublish), DELETE
│   │   ├── globals.css
│   │   ├── layout.tsx                 # Root layout and page metadata
│   │   └── page.tsx                   # Studio Admin & Public Catalogue UI
│   ├── components/
│   │   ├── ConfirmModal.tsx           # Custom delete confirmation modal
│   │   └── PackageForm.tsx            # Slide-over create/edit drawer with live preview
│   ├── lib/
│   │   └── storage.ts                 # Disk read/write helpers & 5 synthetic seed records
│   └── types/
│       └── service-package.ts         # TypeScript models & shared input validator
├── IMPLEMENTATION_NOTES.md            # Detailed architecture and acceptance notes
└── README.md                          # Setup guide and project documentation
```

---

## Local Setup & Run Instructions

### Prerequisites
- **Node.js** 18.18 or later
- **npm**

### Development Setup
1. Clone the repository:
   ```bash
   git clone [https://github.com/wijii/service-catalogue-app.git](https://github.com/wijii/service-catalogue-app.git)
   cd service-catalogue-app
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Open `http://localhost:3000` in your browser. On the first request, `src/lib/storage.ts` automatically creates `data/packages.json` and seeds 5 fictional service packages (3 published, 2 drafts).

### Production Build & Lint Check
```bash
npm run lint
npm run build
npm run start
```

---

## API Endpoints & Role Enforcement

Simulated role-based access control is enforced at the API layer using the `x-role` request header (`admin` vs. unauthenticated/public):

| Method | Endpoint | Required Header | Behavior |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/packages` | Optional (`x-role: admin`) | Returns all packages for `admin`; filters out unpublished drafts (`isPublished: false`) for public requests. |
| `POST` | `/api/packages` | `x-role: admin` | Validates payload and creates a new package (`201 Created`), or returns `403 Forbidden` without admin header. |
| `PUT` | `/api/packages/[id]` | `x-role: admin` | Validates payload and updates package fields and price (`200 OK`), or returns `403 Forbidden`. |
| `PATCH` | `/api/packages/[id]` | `x-role: admin` | Toggles `isPublished` to publish or unpublish pricing (`200 OK`), or returns `403 Forbidden`. |
| `DELETE` | `/api/packages/[id]` | `x-role: admin` | Permanently deletes the package from `data/packages.json` (`200 OK`), or returns `403 Forbidden`. |

---

## Both-Sides Validation Rules

`validatePackageInput()` in `src/types/service-package.ts` runs on both the client form and the backend `POST` / `PUT` routes:

- **Package Name:** Required string, `3–80` characters
- **Category:** Required string, `2–40` characters
- **Price (USD):** Valid finite number greater than `0` and up to `1,000,000`
- **Billing Cycle:** Must be `"One-time"`, `"Monthly"`, or `"Yearly"`
- **Description:** Required string, `10–300` characters

---

## Acceptance Verification

- **End-to-End Persistence:** Creating, editing, publishing, and deleting packages updates `data/packages.json` on disk and survives full browser reloads.
- **Dual-Side Validation:** Invalid inputs (empty fields, non-positive prices, short descriptions) are blocked in the UI and independently rejected with `400 Bad Request` by the API when client validation is bypassed.
- **Role Restriction:** Switching to **Public Catalogue** hides draft packages and admin controls, and non-admin API write requests receive `403 Forbidden`.
- **Empty States & Data Hygiene:** Unpublishing or deleting all packages displays clean empty-state messaging, and all seeded records use synthetic studio data with no real credentials or personal information.