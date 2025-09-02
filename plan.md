# Farm Fund — Implementation Plan

### Phase 3 — Base Masters CRUD (Day 2)

- Companies, Farmers, Products pages with list/search/sort/paginate and CSV export.
- Zod validators + REST handlers.
  **Acceptance:** Create/edit/delete works; unique constraints enforced; product unit enum selectable.

### Phase 4 — Purchases & Inventory Core (Day 2–3)

- Purchase form & list; executive selector.
- Inventory recompute function and hooks after mutations.
  **Acceptance:** Inventory increases with purchases; unit tests pass.

### Phase 5 — Indents → Multi-Delivery & Returns (Day 3)

- Indent page with progress bar; Add Delivery dialog.
- Prevent over-delivery; Returns linked to Delivery with deduction amount.
  **Acceptance:** Playwright test covers over-delivery block and return flow.

### Phase 6 — Damages & Expenses (Day 3)

- Damage entry tied to Purchase; Expenses module (date, amount, note).
  **Acceptance:** Inventory decreases on damage; expenses visible in reports.

### Phase 7 — Payments & Credit Period (Day 4)

- Payments In/Out ledger per Company; outstanding & overdue calc using `creditPeriodDays`.
- Dashboard widget: Top 10 overdue.
  **Acceptance:** Overdue companies highlighted; unit tests for ledger & overdue.

### Phase 8 — Weighment & Dispatch Uploads (Day 4)

- S3 presigned uploads; purchase weighment optional; dispatch requires kg, price, and at least one image.
- FileAsset storage and previews.
  **Acceptance:** Uploads succeed locally via MinIO; validation errors shown.

### Phase 9 — Driver KM Proof & Approvals (Day 4–5)

- Start/End KM images on dispatch; admin approval queue for “dumb” and “return”.
  **Acceptance:** Admin can approve/reject; status reflected in lists.

### Phase 10 — Dashboard & Reports (Day 5)

- Sales/Purchase/Profit charts (weekly/monthly/yearly/today), dispatch count, Today’s Status panel.
  **Acceptance:** Charts render from real queries; report API returns correct aggregates.

### Phase 11 — Tests & Hardening (Day 5)

- Jest for inventory/ledger; Playwright for critical user journeys.
- Rate limiting on auth/write APIs; 404/500 error pages; logging.
  **Acceptance:** CI passes all jobs; lighthouse a11y ≥ 90.

### Phase 12 — CI/CD & Docs (Day 5)

- GitHub Actions (lint, typecheck, build, unit, e2e).
- Dockerfile + docker-compose (web, postgres, minio).
- README with setup, env var template, seed, deploy steps (Vercel + Neon/R2).
  **Acceptance:** One-click deploy works; .env.example complete.

---

## 2) Data Model Snapshot

See `.cursorrules [models]`. All relations use explicit foreign keys with `onDelete: Restrict` except FileAssets which cascade on parent delete. Add unique indexes where noted.

## 3) API Contracts (REST)

- `POST /api/auth/login` — credentials → session (NextAuth under the hood)
- `GET /api/companies` (+q, sort, page), `POST /api/companies`, `PATCH /api/companies/:id`, `DELETE /api/companies/:id`
- Similarly for farmers, products.
- `POST /api/purchases` — recompute inventory in tx.
- `POST /api/indents` → `POST /api/deliveries` (validates remaining qty).
- `POST /api/returns` (links delivery; applies deduction rules).
- `POST /api/damages`
- `POST /api/payments` (direction IN/OUT, type)
- `GET /api/reports/today-status`
- `GET /api/reports/overdue`
- `POST /api/uploads/presign` (kind, entity) → url, fields
  All inputs/outputs use Zod schemas in `@/lib/validators/*`.

## 4) RBAC Matrix (high level)

- **ADMIN:** all modules, approvals, user/role admin
- **EXECUTIVE:** purchases, deliveries/dispatch, payments, returns, dashboard
- **STAFF:** purchases, deliveries, weighment uploads only
  Route middleware denies unknown roles; server checks re-validate.

## 5) Inventory Rules

stock = Σ(purchases.quantity) - Σ(deliveries.quantity) - Σ(damages.quantity) + Σ(returns.quantity) # when material comes back into stock

- Recompute after each mutation within a DB transaction.
- Provide `/api/admin/reindex-inventory?productId=*` for admin-only bulk fix.

## 6) Credit & Overdue Logic

- Invoice/ledger per company: `outstanding = Σ(sales) - Σ(payments_in) + Σ(payments_out)`
- `overdue = outstanding > 0 && (last_invoice_date + creditPeriodDays) < today`
- Show Pending Amount list (top 10) on dashboard.

## 7) Uploads

- MinIO in dev via docker-compose; bucket `farm-fund`.
- Validate image type and max size (e.g., 5MB each, 20MB total per entity).
- Store only public (or signed) object keys + URLs in FileAsset.

## 8) DX & Quality Gates

- CLI scripts: `pnpm db:reset`, `pnpm seed`, `pnpm test:watch`.
- Lint rules: no `any`, exhaustive switch, no-floating-promises.
- Error boundary & toast notifications.

## 9) Environment & Secrets

- Provide `.env.example` for all required keys (see `.cursorrules [env]`).
- Document local, staging, prod configs.

## 10) Risks & Mitigations

- **Schema drift:** lock via `.cursorrules` guardrails; PR review checklist.
- **Over-delivery bugs:** Playwright scenario; server-side cap check.
- **File sprawl:** enforce `FileAsset.kind` enum + cleanup job.
- **Long lists:** server pagination; indexed queries.

## 11) Definition of Done

- Feature has: UI, API, validators, tests, RBAC checks, docs, manual test steps, and appears on dashboard or nav where appropriate.

## 12) Developer Checklist (per PR)

- [ ] Updated Zod schema & types
- [ ] Server validation and try/catch with standardized error format
- [ ] Unit/e2e tests added or updated
- [ ] Accessibility labels & empty states
- [ ] Added to sidebar navigation if applicable
- [ ] README/CHANGELOG touched if needed;
