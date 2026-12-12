# Implementation Notes — Service Catalogue Prototype (FS-018)

## 1. Approach & Architecture
This prototype implements a standalone service catalogue and pricing manager using a unified fullstack architecture in Next.js (App Router). Co-locating the React client interface with RESTful API Route Handlers keeps the data flow direct and easy to inspect end-to-end:

- **API Layer (`src/app/api/packages` & `src/app/api/packages/[id]`):** Exposes `GET`, `POST`, `PUT`, `PATCH`, and `DELETE` endpoints for managing service packages and toggling published pricing states.
- **Persistence Layer (`src/lib/storage.ts`):** Uses Node.js `fs/promises` to read and write structured JSON records in `data/packages.json`. On initial load, it automatically seeds 5 fictional studio packages (3 published, 2 drafts) so the application works out of the box without external database credentials.
- **Shared Validation Schema (`src/types/service-package.ts`):** A single `validatePackageInput()` function enforces field rules on both the client form and the backend API routes—checking name length (3–80 chars), category length (2–40 chars), positive numeric price (`> 0` and `<= 1,000,000`), allowed billing cycles (`One-time`, `Monthly`, `Yearly`), and description length (10–300 chars).
- **Simulated Role Enforcement:** Requests pass an `x-role` header (`admin` vs. unauthenticated/public). `GET /api/packages` filters out unpublished drafts unless `x-role: admin` is present, while `POST`, `PUT`, `PATCH`, and `DELETE` reject non-admin calls with `403 Forbidden`.

---

## 2. Tools Used
- **Frontend:** Next.js (App Router), React, TypeScript, Tailwind CSS
- **Backend:** Next.js Route Handlers
- **Storage:** Local JSON file storage (`data/packages.json`) with synthetic seed records
- **Tooling & Version Control:** ESLint, npm, Git, and GitHub

---

## 3. Key Features
- **Studio Admin Dashboard:** Displays live summary metrics (Total Packages, Published Live, Unpublished Drafts, Average Rate), status tabs (`All`, `Published`, `Draft`), category chips, and instant search filtering.
- **Slide-Over Package Editor with Live Preview:** Allows creating and editing packages inside a drawer featuring a live rate-card preview ticket, description character counter, and a QA toggle to bypass client validation and test server-side rejection.
- **One-Click Price Publishing:** Lets admins publish draft packages or unpublish live ones with immediate disk persistence and toast notifications.
- **Public Catalogue Storefront:** Provides a read-only client view displaying only published packages alongside a deliverables inspection modal.
- **Resilient Edge-Case States:** Includes a custom confirmation modal before deleting packages and dedicated empty-state views when no packages are published or match active filters.

---

## 4. Acceptance Verification Summary
- **End-to-End Persistence:** Creating, editing, publishing, and deleting packages updates `data/packages.json` and survives full browser reloads.
- **Dual-Side Validation:** Invalid inputs (empty fields, non-positive prices, short descriptions) are blocked in the UI and independently rejected with `400 Bad Request` by the API.
- **Access Control & Data Hygiene:** Public catalogue requests cannot view drafts or invoke mutating endpoints, and all seeded records use synthetic studio data with no real credentials or personal information.