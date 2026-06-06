# ExampleHR Time-Off Frontend

## Technical Requirements Document and Implementation Plan

Author: Staff Frontend Engineer / System Design Review

Date: 2026-06-05

Status: Proposed, pre-implementation

---

## 1. Executive Summary

ExampleHR needs a Time-Off frontend that feels immediate to employees and managers while remaining truthful to an external HCM system that owns the real balances. The core design problem is not rendering forms or tables; it is handling divergence between local optimistic state and a mutable remote source of truth.

The recommended design is a Next.js 16 App Router application that uses:

- Server-rendered route shells for fast initial loads
- Client-side interaction islands for role-specific workflows
- TanStack Query for server-state caching, optimistic mutations, rollback, and revalidation
- Next.js Route Handlers as the application API surface
- A shared mock HCM service layer, with minimal mock endpoints for simulation and testing
- Explicit versioned balance snapshots to detect stale reads and write conflicts
- A reconciliation loop that rehydrates authoritative balances after user actions
- Storybook and test fixtures that model happy paths, conflicts, stale data, silent failures, partial hydration, and anniversary bonus shifts

This design favors honesty over illusion. Users receive instant feedback through optimistic UI, but the interface always communicates when a result is pending verification, reconciled, partially stale, or rejected by the HCM source of truth.

---

## 2. Problem Statement

We need to build a Time-Off frontend for employees and managers that supports balance visibility and time-off approval flows across employees and locations, while treating an external HCM system as the source of truth for accrual balances.

The system must:

- Read balances in real time
- Support bulk hydration for manager/team views
- Allow optimistic updates for request submission and approval actions
- Reconcile local UI state when HCM data changes outside the app
- Simulate anniversary bonus accrual behavior
- Recover from silent failures where a write appears accepted locally but is not durably reflected upstream
- Return explicit conflict responses for stale or invalid mutations
- Be demonstrable via Storybook and a comprehensive test suite

The major challenge is consistency under uncertainty:

- The UI needs to feel instant
- The HCM may update balances asynchronously
- Two actors can modify the same employee balance concurrently
- Some upstream failures may be delayed or silent
- Balance rules depend on employee location and employment anniversary

---

## 3. Challenges

### 3.1 Source-of-truth mismatch

The UI can never assume its cached or optimistic state is authoritative. Every important balance must be treated as a snapshot with a freshness boundary and version token.

### 3.2 Per-employee and per-location balance rules

Balance availability is a function of employee identity, location policy, and timing. This makes caching and optimistic deduction more complex than a simple global PTO counter.

### 3.3 Concurrent actors

Employees, managers, admins, scheduled accrual jobs, and external HCM updates may all touch the same logical balance.

### 3.4 Real-time reads vs responsive UX

If every UI state waits on HCM, the UX becomes slow and fragile. If too much is cached locally, the app becomes dishonest.

### 3.5 Silent failures

Some workflows must assume that a local mutation can appear successful while the upstream system later rejects, drops, or rolls back the change.

### 3.6 Partial hydration in team views

Manager pages may need dozens or hundreds of employee balance snapshots. A single slow employee record should not block the entire page.

### 3.7 Deterministic simulation

Anniversary bonus logic must be testable and demoable without depending on real calendar jobs or production HCM behavior.

### 3.8 Next.js 16 constraints

This repo currently uses a Next 16 App Router scaffold and TypeScript files. The assessment requires JavaScript-only implementation, so the build plan must include conversion of app files and test/storybook config to JavaScript while preserving App Router conventions. Route Handlers are public endpoints and are not cached by default, which aligns well with real-time HCM reads.

---

## 4. Architecture Diagram (ASCII)

```text
                  +---------------------------------------+
                  |            Browser Client             |
                  |---------------------------------------|
                  | Employee View / Manager View          |
                  | TanStack Query cache + mutations      |
                  +-------------------+-------------------+
                                      |
                           HTTPS / JSON
                                      |
             +------------------------v------------------------+
             |       Next.js App Router Application           |
             |------------------------------------------------|
             | Server Components: shells, initial layout      |
             | Client Components: forms, tables, banners      |
             | Route Handlers: app-facing API contracts       |
             +------------------------+------------------------+
                                      |
                           shared service calls
                                      |
             +------------------------v------------------------+
             |          Mock HCM Service Layer                |
             |------------------------------------------------|
             | Balances, requests, approvals, policies        |
             | Conflict simulation, silent failure toggles    |
             | Anniversary bonus simulation                   |
             +------------------------+------------------------+
                                      |
                          authoritative in-memory state
```

### Architecture simplification

- The UI talks only to application API route handlers.
- Route handlers call shared mock HCM service functions directly.
- Mock HCM route handlers, if included, should be thin wrappers around the same service functions for testing and simulation, not a second full business layer.
- This keeps the architecture realistic for a 48-hour assessment and avoids duplicate endpoint stacks.

---

## 5. Component Tree

```text
app/
  layout.js
  page.js
  (employee)/
    employee/
      [employeeId]/
        page.js
        loading.js
  (manager)/
    manager/
      [managerId]/
        page.js
        loading.js

UI tree
  AppShell
    TopNav
    RoleSwitcherDevOnly
    PageHeader
    EmployeeDashboard
      BalanceContainer
        useBalanceQuery
        BalanceSummaryCard
        FreshnessBadge
        ReconciliationBanner
      RequestContainer
        RequestForm
        RequestImpactPreview
        useCreateRequestMutation
        OptimisticStatus
      RequestHistoryContainer
        useRequestHistoryQuery
        RequestHistoryTable
    ManagerDashboard
      TeamFilterBar
      TeamBalanceContainer
        useTeamBalancesQuery
        TeamBalanceTable
        TeamHydrationStatusPanel
      ApprovalQueueContainer
        usePendingRequestsQuery
        ApprovalQueue
        ApprovalDrawer
        useApproveRequestMutation
        useRejectRequestMutation
      ConflictPanel
    Shared
      ToastRegion
      InlineStatus
      EmptyState
      ErrorState
      Skeletons
```

### Component responsibility mapping

#### Server components

- UI responsibility: route shells, page framing, and role-aware layout.
- State responsibility: stable route params and page-level boundaries.
- Data responsibility: pass identifiers into client entry components, not volatile balance snapshots.

#### EmployeeDashboard

- UI responsibility: compose the employee-facing experience.
- State responsibility: coordinate loading, stale, and optimistic disclosure states.
- Data responsibility: delegate balance and request data to TanStack Query hooks.

```text
EmployeeDashboard
├── BalanceContainer
│   ├── UI: current balances and freshness messaging
│   ├── State: loading, stale, revalidating, conflict banners
│   ├── Data: useBalanceQuery(employeeId, locationId)
│   ├── BalanceSummaryCard
│   ├── FreshnessBadge
│   └── ReconciliationBanner
├── RequestContainer
│   ├── UI: request submission and optimistic feedback
│   ├── State: form state, optimistic status, rollback copy
│   ├── Data: useCreateRequestMutation()
│   ├── RequestForm
│   ├── RequestImpactPreview
│   └── OptimisticStatus
└── RequestHistoryContainer
    ├── UI: request list and statuses
    ├── State: filtering/sorting if needed
    ├── Data: useRequestHistoryQuery(employeeId)
    └── RequestHistoryTable
```

#### ManagerDashboard

- UI responsibility: present team balances and approval workflows without overloading one component.
- State responsibility: team filters, selected request, and conflict visibility.
- Data responsibility: keep team hydration and approval mutations in separate query/mutation hooks.

```text
ManagerDashboard
├── TeamBalanceContainer
│   ├── UI: team balances table and row-level failures
│   ├── State: visible slice, partial hydration messaging
│   ├── Data: useTeamBalancesQuery(managerId, filters)
│   ├── TeamBalanceTable
│   └── TeamHydrationStatusPanel
├── ApprovalQueueContainer
│   ├── UI: pending approvals and action drawer
│   ├── State: selected request, pending mutation state
│   ├── Data: usePendingRequestsQuery(managerId)
│   ├── ApprovalQueue
│   ├── ApprovalDrawer
│   ├── useApproveRequestMutation()
│   └── useRejectRequestMutation()
└── ConflictPanel
    ├── UI: authoritative replacement state and retry guidance
    ├── State: conflict disclosure
    └── Data: receives normalized conflict payloads
```

#### Shared presentation components

- UI responsibility: reusable display primitives.
- State responsibility: minimal; accept props rather than own server state.
- Data responsibility: none directly. These components should stay Storybook-first and route-agnostic.

---

## 6. Folder Structure

Recommended target structure after JavaScript-only conversion:

```text
app/
  layout.js
  page.js
  employee/
    [employeeId]/
      page.js
      loading.js
  manager/
    [managerId]/
      page.js
      loading.js
  api/
    balances/
      route.js
    balances/
      batch/
        route.js
    time-off/
      requests/
        route.js
    time-off/
      requests/
        [requestId]/
          approve/
            route.js
          reject/
            route.js
    reconciliation/
      route.js
    mock-hcm/
      simulation/
        anniversary/
          route.js

components/
  employee/
  manager/
  shared/

lib/
  api/
    balances.js
    timeOff.js
    reconciliation.js
  query/
    queryClient.js
    queryKeys.js
  domain/
    balanceMath.js
    conflicts.js
    permissions.js
    simulation.js
  mocks/
    seed.js
    mockHcmStore.js
    mockHcmService.js
  utils/
    dates.js
    ids.js
    http.js

stories/
  employee/
  manager/
  shared/
  fixtures/

tests/
  unit/
  integration/
  e2e/

public/
docs/
```

### Notes

- TanStack Query replaces any need for a custom optimistic store or custom polling module.
- `lib/mocks/mockHcmService.js` should contain reusable mock HCM business logic shared by route handlers and tests.
- Keep `/api/mock-hcm/simulation/anniversary` as a focused demo and test surface rather than mirroring every application route with a second endpoint stack.
- Keep domain logic in `lib/domain` so it is testable outside React.
- Keep Storybook fixtures independent from route handlers to prevent stories from being brittle.

---

## State Management and Data Fetching Decision

### Chosen solution: TanStack Query

TanStack Query is the best fit for this assessment because the hardest part of the system is not broad client-owned UI state, it is managing server-derived state that can change underneath the application.

It was chosen because it directly supports:

- optimistic updates
- rollbacks
- query invalidation
- background revalidation
- reconciliation support
- an external source-of-truth architecture where HCM remains authoritative

For this submission, TanStack Query is the best balance of implementation speed, reviewer familiarity, and correctness under changing remote state.

### Preferred patterns for this system

- `useQuery` for balances, request history, pending approvals, and team batch hydration
- `useMutation` for request creation, approval, rejection, and anniversary simulation triggers
- `onMutate` to snapshot prior query state and apply optimistic changes
- `onError` to restore prior state on failure or conflict
- `onSettled` to invalidate and re-read authoritative balance and request queries
- query-key based invalidation to keep reconciliation targeted

These optimistic update and invalidation patterns are the preferred approach for this system.

### Why not Redux Toolkit

Redux Toolkit is strong when the main problem is large-scale client-owned state orchestration. That is not the main problem here.

Reasons not selected:

- adds reducer and async orchestration structure that is unnecessary for a 48-hour assessment
- would still require custom conventions for cache invalidation and reconciliation
- solves more global state problems than this system actually has

### Why not Zustand

Zustand is lightweight and useful for local UI state, but it is not a complete server-state strategy on its own.

Reasons not selected:

- optimistic updates and rollback would become more custom
- invalidation and background revalidation would need extra conventions
- external source-of-truth synchronization would be less standardized

### Why not React Context

React Context is appropriate for stable cross-cutting values like theme, auth metadata, or feature flags. It is not the right primary tool for volatile HCM-backed balance data.

Reasons not selected:

- no built-in query cache lifecycle
- no built-in mutation lifecycle for optimistic updates and rollback
- risks ad hoc data-fetching and avoidable re-renders

### Final decision

TanStack Query is the preferred approach because it gives this assessment exactly what it needs: optimistic mutations, rollback support, query invalidation, and background revalidation for an external source-of-truth system.

---

## Why Optimistic Updates Were Chosen

### Pessimistic approach

Definition:

- wait for the HCM response before updating the UI

Pros:

- simpler correctness
- fewer rollback paths

Cons:

- poor UX
- slower perceived performance

### Optimistic approach

Definition:

- update the UI immediately
- verify in the background
- reconcile against authoritative HCM state

Pros:

- better user experience
- aligns with assessment goals

Cons:

- requires rollback and conflict handling

### Final decision

Use optimistic updates combined with mandatory reconciliation.

This keeps the UI responsive while remaining honest about HCM as the source of truth.

---

## 7. Data Flow Diagrams

### 7.1 Employee balance read

```text
Employee Page Load
  -> Server component loads employee shell
  -> BalanceContainer runs useBalanceQuery(employeeId, locationId)
  -> Query calls /api/balances?employeeId=E1&locationId=L1
  -> Route handler validates request
  -> Route handler calls mockHcmService.getBalance()
  -> Route handler returns normalized authoritative snapshot
  -> Client renders balance + freshness state
```

### 7.2 Manager batch hydration

```text
Manager Team Page
  -> TeamBalanceContainer runs useTeamBalancesQuery()
  -> Query calls /api/balances/batch
  -> Route handler validates payload
  -> Route handler calls mockHcmService.getBalancesBatch()
  -> Service returns per-employee results
     - success rows
     - not found rows
     - stale rows
     - temporarily unavailable rows
  -> Client renders table incrementally
  -> Failed rows are marked retriable without blocking the rest
```

### 7.3 Employee request submission with optimistic update

```text
Submit PTO Request
  -> useCreateRequestMutation.onMutate snapshots current query state
  -> Client computes optimistic impact preview
  -> UI immediately shows "pending verification"
  -> POST /api/time-off/requests
  -> Route handler validates request against latest known version
  -> Route handler calls mockHcmService.createRequest()
  -> Service accepts, rejects, or returns conflict
  -> onError rolls back if needed
  -> onSettled invalidates balance and request queries
  -> Client converges through reconciliation
```

### 7.4 Reconciliation after mutation

```text
Mutation completes or times out
  -> Mutation onSettled invalidates targeted query keys
  -> Queries refetch authoritative state
  -> Optional /api/reconciliation endpoint is used for combined re-read when useful
  -> Client compares authoritative snapshot with optimistic projection
  -> If equal: mark operation reconciled
  -> If different: replace UI state, surface discrepancy banner
```

### 7.5 Anniversary bonus simulation

```text
Simulate Anniversary
  -> User or story fixture selects date/person/location
  -> Client triggers anniversary simulation mutation
  -> Route handler calls mockHcmService.applyAnniversaryBonus()
  -> Updated balance version emitted
  -> Targeted balance queries are invalidated and refetched
```

---

## 8. Cache Strategy

## Goals

- Avoid lying about balances
- Keep route transitions and list rendering fast
- Limit duplicate fetches
- Preserve UX during reconciliation

## Recommended approach

### 8.1 No long-lived cache for authoritative balances

Balance reads should be treated as real-time operational data. Do not use long-lived server caching for balance endpoints. Route Handlers are uncached by default in Next 16, which is the right baseline.

### 8.2 TanStack Query client cache

Maintain query cache entries keyed by:

- `employeeId`
- `locationId`
- `balanceType`

Each entry stores:

- `snapshot`
- `version`
- `fetchedAt`
- `staleness` enum
- `pendingMutationIds`

This cache is for rendering continuity, optimistic workflows, and background revalidation. It is not the source of truth.

### 8.3 Server component usage

Use Server Components for page shells and non-volatile metadata. Avoid server-side caching of balance values until real production requirements justify it.

### 8.4 Batch hydration caching

Manager batch hydration should use query-key deduplication and targeted invalidation rather than any custom fetch cache.

### 8.5 Freshness model

Balance snapshots should expose:

- `version`
- `updatedAt`
- `readAt`
- `source = "hcm"`
- `freshness = "fresh" | "revalidating" | "stale" | "conflicted"`

### Tradeoffs

- Minimal caching increases network traffic, but preserves correctness.
- Query caching improves responsiveness, but requires visible freshness labeling.
- Avoiding shared server caches simplifies honesty semantics for an assessment-scale system.

---

## 9. Optimistic Update Strategy

## Principle

Optimistic UI is allowed for user experience, but optimistic state must be visibly provisional until reconciled.

## Mutation model

Every mutation should include:

- `mutationId`
- `employeeId`
- `locationId`
- `requestId` if existing entity
- `baseBalanceVersion`
- `submittedAt`
- `actorRole`

## TanStack Query mutation lifecycle

The implementation should rely on TanStack Query mutation hooks rather than a custom optimistic state store.

- `onMutate` captures previous query values and applies optimistic projections
- `onError` restores captured values on failure or conflict
- `onSettled` invalidates balance, request, and approval queries for reconciliation
- `mutationId` is still passed through request payloads for idempotency and traceability

## UX rules

- Immediately reflect a predicted balance delta in the UI using query cache updates.
- Mark predicted balances with a pending state badge.
- Do not collapse pending and authoritative balances into the same visual treatment.
- Show the user both:
  - predicted post-action balance
  - latest confirmed balance
  when they diverge materially

## Safe optimistic operations

- Employee submits a new time-off request
- Manager approves a request
- Manager rejects a request
- Client-side request form previews

## Unsafe optimistic operations

These should be simulated visually but not treated as committed until verified:

- Direct manual balance overrides
- Cross-location employee transfers
- Anniversary bonus accruals triggered externally

### Rollback behavior

If the mutation fails or conflicts:

- Remove the optimistic delta
- Restore the last confirmed snapshot
- Keep the user-visible request artifact if useful for debugging, labeled as failed
- Provide an immediate retry path

---

## 10. Reconciliation Strategy

## Objective

Converge the UI to HCM truth after every mutation and after any detected stale read.

## Triggers

- Successful mutation response
- Mutation timeout
- Page/tab refocus
- Manual refresh action
- Manager approval queue refresh
- Anniversary simulation event

## Mechanism

### 10.1 Targeted re-read after mutation

After any mutation, fetch:

- latest balance snapshot
- latest request state
- latest approval state if manager action

### 10.2 Lightweight verification

Use TanStack Query defaults and targeted options instead of custom polling infrastructure:

- `refetchOnWindowFocus` for stale-tab recovery
- `invalidateQueries` after relevant mutations
- targeted `refetchQueries` when the UI needs immediate verification
- optional `refetchInterval` only for screens with pending requests that still need confirmation

### 10.3 Snapshot comparison

Compare:

- authoritative `version`
- authoritative `balanceAmount`
- authoritative request status

against local projected state.

### 10.4 Reconciliation outcomes

- `match`: mark reconciled, remove pending markers
- `benign drift`: update UI quietly, log telemetry
- `user-visible drift`: update UI and show discrepancy banner
- `hard conflict`: move item to conflict state and require user acknowledgment

## Why this works

It preserves snappy interactions while explicitly designing for the reality that remote data may change between read and write.

---

## 11. Conflict Resolution Strategy

## Conflict categories

### 11.1 Version conflict

Client wrote against an old `baseBalanceVersion`.

### 11.2 Policy conflict

Request violates location rules, manager permissions, maximum allowed hours, or overlap constraints.

### 11.3 State conflict

The request has already been approved, rejected, cancelled, or modified elsewhere.

### 11.4 Balance conflict

The requested amount exceeds the current HCM-confirmed balance due to external changes.

## API response shape

Conflicts should return `409 Conflict` with machine-readable details:

- `code`
- `message`
- `currentVersion`
- `authoritativeSnapshot`
- `resolvable`
- `suggestedAction`

## UI handling

- Freeze optimistic commit for that record
- Show the authoritative replacement snapshot
- Explain why the action was rejected
- Offer retry only when it is safe

## Example resolvable flows

- Employee retries after refreshing balance
- Manager re-approves using latest queue state
- User edits requested hours/dates to fit new balance

## Example non-resolvable flows

- Request already rejected by another manager
- Employee transferred locations and policy changed

---

## 12. Silent Failure Recovery Strategy

## Definition

A silent failure occurs when a client receives an ambiguous or superficially successful result, but the HCM source of truth does not reflect the mutation after a verification window.

## Detection signals

- Network timeout after optimistic submission
- 202-like accepted semantics without durable downstream confirmation
- Post-mutation reconciliation returns unchanged authoritative state
- Request entity missing after optimistic creation

## Recovery flow

```text
optimistic submit
  -> no definitive failure
  -> enter "verification pending"
  -> schedule reconciliation checks
  -> if authoritative state converges: mark success
  -> if authoritative state never reflects change within timeout budget:
       mark silent_failure_suspected
       restore confirmed balance
       surface "We couldn't verify this change"
```

## UX requirements

- Never show a silent failure as confirmed success
- Keep the user’s intended action visible until verification resolves
- Provide retry and manual refresh
- Preserve idempotency by reusing `mutationId` on retry where applicable

## Telemetry requirements

Record:

- mutation type
- actor role
- timeout duration
- reconciliation attempts
- final outcome

---

## 13. Manager Approval Validation Strategy

Manager actions must be validated both in the UI and the application route handlers, with route handlers treated as authoritative for application logic.

## Required checks

### 13.1 Actor authorization

- Manager can only act on employees in scope
- Manager role must be valid for the employee’s location or org slice

### 13.2 Request validity

- Request exists
- Request belongs to the targeted employee
- Request is still pending
- Request has not already been processed

### 13.3 Balance and policy consistency

- Approval does not violate current HCM balance rules
- Any pending anniversary bonus or location-specific carry rules are accounted for

### 13.4 Version validation

- Approval is based on latest request version and balance version

## Approval outcome states

- `approved_reconciled`
- `approved_pending_reconciliation`
- `rejected_reconciled`
- `conflict_requires_refresh`
- `failed_unverified`

## Tradeoff

Revalidating approval against current HCM state adds latency, but avoiding it would create false approvals against outdated balances.

---

## 14. API Contract Definitions

All contracts below are proposed internal assessment contracts. They are intentionally explicit so Storybook, tests, and route handlers can share the same fixtures.

### 14.1 GET `/api/balances`

Purpose: fetch authoritative balance snapshot for one employee/location pair.

Query params:

- `employeeId` required
- `locationId` required

Response `200`:

```json
{
  "data": {
    "employeeId": "emp_123",
    "locationId": "loc_us_ny",
    "balanceType": "vacation",
    "availableHours": 64,
    "pendingHours": 8,
    "currencyOrUnit": "hours",
    "version": "bal_v42",
    "updatedAt": "2026-06-05T09:00:00.000Z",
    "readAt": "2026-06-05T09:00:01.200Z",
    "source": "hcm",
    "freshness": "fresh"
  }
}
```

Errors:

- `400` invalid params
- `404` employee/location balance not found
- `503` upstream unavailable

### 14.2 POST `/api/balances/batch`

Purpose: hydrate multiple employee/location balances for manager view.

Request:

```json
{
  "items": [
    { "employeeId": "emp_1", "locationId": "loc_us_ny" },
    { "employeeId": "emp_2", "locationId": "loc_us_ca" }
  ]
}
```

Response `200`:

```json
{
  "data": [
    {
      "employeeId": "emp_1",
      "locationId": "loc_us_ny",
      "status": "ok",
      "snapshot": {
        "availableHours": 40,
        "pendingHours": 0,
        "version": "bal_v3",
        "updatedAt": "2026-06-05T08:00:00.000Z",
        "readAt": "2026-06-05T08:01:00.000Z",
        "freshness": "fresh"
      }
    },
    {
      "employeeId": "emp_2",
      "locationId": "loc_us_ca",
      "status": "unavailable",
      "error": {
        "code": "UPSTREAM_TIMEOUT",
        "message": "Balance temporarily unavailable"
      }
    }
  ]
}
```

Notes:

- Batch endpoint must allow partial success.
- A single failure must not fail the full manager hydration request.

### 14.3 POST `/api/time-off/requests`

Purpose: employee submits a time-off request.

Request:

```json
{
  "mutationId": "mut_001",
  "employeeId": "emp_123",
  "locationId": "loc_us_ny",
  "baseBalanceVersion": "bal_v42",
  "request": {
    "type": "vacation",
    "startDate": "2026-07-01",
    "endDate": "2026-07-02",
    "hours": 16,
    "reason": "Family event"
  }
}
```

Response `201`:

```json
{
  "data": {
    "requestId": "req_987",
    "status": "pending_approval",
    "mutationState": "accepted_unreconciled",
    "predictedBalance": {
      "availableHours": 48
    }
  }
}
```

Response `409`:

```json
{
  "error": {
    "code": "BALANCE_VERSION_CONFLICT",
    "message": "Balance changed before request submission",
    "currentVersion": "bal_v43",
    "authoritativeSnapshot": {
      "availableHours": 56,
      "pendingHours": 4,
      "version": "bal_v43"
    },
    "resolvable": true,
    "suggestedAction": "refresh_and_retry"
  }
}
```

### 14.4 POST `/api/time-off/requests/[requestId]/approve`

Purpose: manager approves a pending request.

Request:

```json
{
  "mutationId": "mut_approve_1",
  "managerId": "mgr_5",
  "employeeId": "emp_123",
  "locationId": "loc_us_ny",
  "baseBalanceVersion": "bal_v43",
  "baseRequestVersion": "req_v4"
}
```

Response `200`:

```json
{
  "data": {
    "requestId": "req_987",
    "status": "approved",
    "mutationState": "accepted_unreconciled"
  }
}
```

Possible errors:

- `403` manager out of scope
- `404` request missing
- `409` request or balance conflict
- `503` upstream unavailable

### 14.5 GET `/api/reconciliation`

Purpose: refetch authoritative state for one record set after optimistic action.

Query params:

- `employeeId`
- `locationId`
- optional `requestId`

Response `200`:

```json
{
  "data": {
    "balance": {
      "availableHours": 48,
      "pendingHours": 16,
      "version": "bal_v44",
      "updatedAt": "2026-06-05T09:04:00.000Z"
    },
    "request": {
      "requestId": "req_987",
      "status": "pending_approval",
      "version": "req_v5"
    }
  }
}
```

### 14.6 Mock HCM endpoints

Recommended mock HCM exposure for the assessment:

- `POST /api/mock-hcm/simulation/anniversary`

Implementation note:

- the primary application routes should call shared mock HCM service functions directly
- mock HCM route handlers should exist only where they help testing, simulation, or reviewer demos
- avoid duplicating every app-facing route with a second mock endpoint unless the assessment explicitly requires it

Mock HCM requirements:

- Store versioned balances and requests in memory for the assessment
- Simulate conflict responses deterministically
- Support silent failure scenarios via configurable fixture flags
- Support per-location policies

---

## 15. Storybook State Matrix

Storybook should prove not only design fidelity, but system behavior under uncertainty.

### Employee stories

- Default fresh balance
- Loading balance
- Stale balance with refresh prompt
- PTO request form pristine
- PTO request optimistic pending
- PTO request reconciled success
- PTO request rolled back after conflict
- PTO request silent failure suspected
- Balance changed externally during form completion
- Anniversary bonus applied after page load

### Manager stories

- Team table fully hydrated
- Team table partially hydrated with row-level failures
- Approval queue with pending request
- Approval optimistic success pending reconciliation
- Approval conflict due to stale request version
- Approval blocked by location policy
- Approval silent failure suspected
- Employee transferred locations mid-session

### Shared stories

- Freshness badge states
- Reconciliation banner states
- Conflict panel states
- Empty results
- Unauthorized / forbidden state
- Upstream unavailable state

### Storybook fixture rules

- Each story must declare authoritative snapshot and optimistic overlay separately.
- Each conflict story must include the stale client snapshot and the authoritative replacement snapshot.
- Silent failure stories must show the transition path, not only the final state.

---

## 16. Testing Strategy

## Testing goals

- Prove correctness of balance math and version checks
- Prove mutation/reconciliation state transitions
- Prove route-handler contracts and conflict responses
- Prove end-to-end UX for employee and manager workflows

## Recommended layers

### 16.1 Unit tests

Scope:

- balance delta calculations
- anniversary bonus calculation
- conflict classification
- permission checks
- mutation helpers and optimistic query-update utilities

Recommendation:

- Use Vitest for unit tests in JavaScript
- Keep domain logic outside React for easy testability

### 16.2 Integration tests

Scope:

- application route handlers calling shared mock HCM service functions
- request validation and normalization
- batch hydration partial-success behavior
- reconciliation flow after ambiguous mutation outcomes

Recommendation:

- Use route-handler level tests and direct shared-service invocation against deterministic fixtures

### 16.3 UI component tests

Scope:

- form validation states
- pending badges
- conflict banners
- manager approval drawer states

Recommendation:

- React Testing Library for synchronous client components
- Avoid heavy reliance on async Server Component unit tests; Next docs favor E2E for async server flows

### 16.4 End-to-end tests

Scope:

- employee reads balance and submits request
- manager batch loads team balances
- manager approves request
- stale balance conflict after external change
- silent failure detection and rollback
- anniversary simulation updates balance

Recommendation:

- Playwright against a running app instance

## Minimum coverage matrix

- Happy path employee flow
- Happy path manager flow
- Conflict on employee submit
- Conflict on manager approval
- Batch hydration partial failure
- Silent failure suspected path
- Anniversary bonus recalculation path
- Per-location policy variance

---

## 17. Risk Analysis

### 17.1 False confidence from optimistic UI

Risk:

- Users believe balances are confirmed when only predicted.

Mitigation:

- Persistent pending/reconciled visual distinctions
- mandatory post-mutation verification

### 17.2 Overcomplicated caching

Risk:

- Engineering time spent on stale cache invalidation instead of correctness.

Mitigation:

- Default to uncached reads for authoritative balances
- keep caching local, short-lived, and transparent

### 17.3 In-memory mock HCM divergence from real production HCM

Risk:

- Assessment architecture may hide real-world latency and persistence issues.

Mitigation:

- Model versioning, conflicts, delayed writes, partial failures, and silent failures explicitly

### 17.4 JavaScript-only requirement vs current TypeScript scaffold

Risk:

- Mixed-language implementation creates inconsistency and wasted setup effort.

Mitigation:

- Early conversion of app files, stories, and tests to JavaScript conventions

### 17.5 Manager view scalability

Risk:

- Batch hydration becomes slow for large teams.

Mitigation:

- partial-success API
- progressive row rendering
- visible-slice hydration first

### 17.6 Policy rule creep

Risk:

- Location rules expand beyond hardcoded assumptions.

Mitigation:

- isolate policy and accrual logic in domain modules with fixtures

---

## 18. Alternative Designs Considered

### Option A: Fully pessimistic UI

Description:

- Never show any optimistic state. All actions wait for HCM confirmation.

Pros:

- Maximum honesty
- Minimal reconciliation complexity

Cons:

- Feels sluggish
- Poor fit for senior AI-first frontend expectations
- Does not demonstrate thoughtful latency handling

Decision:

- Rejected

### Option B: Aggressive client cache with background sync

Description:

- Treat client cache as primary rendering source and sync in background.

Pros:

- Very responsive
- Good perceived performance for repeated navigation

Cons:

- High risk of stale or misleading balances
- More invalidation complexity than the assessment warrants

Decision:

- Rejected

### Option C: WebSocket or SSE push updates

Description:

- Stream balance changes from the server into active sessions.

Pros:

- Strong real-time feel
- Better cross-actor update propagation

Cons:

- Considerably more infrastructure
- Unnecessary for an assessment unless explicitly required

Decision:

- Rejected for initial implementation, keep architecture open to future addition

### Option D: Next.js Route Handlers with shared Mock HCM service layer

Description:

- Build application APIs as route handlers and keep mock HCM business logic in shared service modules.

Pros:

- Matches assessment constraints exactly
- Fast to implement and demo
- Keeps fixtures and behavior deterministic
- Avoids duplicate endpoint logic

Cons:

- Less realistic network topology than a true external service
- Still requires clear separation between app contracts and mock HCM logic

Decision:

- Accepted

---

## 19. Final Recommendation

Build the assessment as a Next.js 16 App Router application with a clean separation between:

- UI state
- TanStack Query server-state management
- app-facing route handlers
- mock HCM service logic
- domain logic for balance math, permissions, conflicts, and simulations

Adopt optimistic UI for employee submissions and manager approvals, but only with:

- versioned balance snapshots
- visible pending/reconciled states
- targeted reconciliation after every mutation
- explicit `409` conflict contracts
- silent-failure detection with rollback and recovery messaging

For the assessment, correctness under concurrent change is the signature capability. A polished UI without clear honesty semantics would underrepresent senior-level systems thinking. This design intentionally demonstrates:

- real-time reads without overcaching
- fast UX without fake certainty
- conflict-aware writes
- deterministic simulation and testing

---

## 20. Implementation Plan

## Phase 0: Prerequisites and repo alignment

- Convert the app scaffold from TypeScript files to JavaScript files to satisfy the assessment constraint.
- Add `docs/technical-requirements.md` as the authoritative implementation blueprint.
- Add baseline lint, test, and Storybook scripts in JavaScript-compatible form.
- Confirm Next 16 App Router conventions remain intact after conversion.

## Phase 1: Domain model and fixtures

- Define canonical fixtures for employees, managers, locations, balances, requests, and policy rules.
- Define versioning strategy for balances and requests.
- Implement deterministic anniversary bonus rule definitions.
- Define shared response schemas for success, conflict, partial failure, and silent failure simulation.

## Phase 2: Mock HCM service layer

- Implement single balance read
- Implement batch balance hydration
- Implement request creation
- Implement approval/rejection
- Implement anniversary simulation endpoint
- Implement fixture toggles for conflict and silent failure scenarios

## Phase 3: Application route handlers

- Implement normalized app-facing balance endpoints
- Implement batch hydration endpoint with partial success semantics
- Implement time-off mutation endpoints
- Implement reconciliation endpoint
- Add validation, error normalization, and authorization rules
- Keep route handlers thin by delegating business logic to shared services

## Phase 4: Frontend route shells and component system

- Build employee route
- Build manager route
- Build shared shell, loading states, empty states, and error states
- Keep route-level fetches minimal and defer volatile data to interactive components

## Phase 5: TanStack Query integration

- Add query client and query key conventions
- Implement query hooks for balances, team hydration, request history, and approvals
- Implement mutation hooks using `onMutate`, `onError`, and `onSettled`
- Render predicted balance deltas
- Add pending verification banners and freshness badges
- Implement targeted re-read and rollback behavior
- Handle silent failure suspected state explicitly

## Phase 6: Storybook coverage

- Build isolated stories for all major states
- Use deterministic fixtures to model conflicts and reconciliations
- Verify component behavior without requiring the full app runtime

## Phase 7: Test suite

- Unit tests for domain logic
- Integration tests for route handlers and reconciliation
- E2E tests for employee and manager workflows

## Phase 8: Hardening and design review

- Validate edge cases
- review UX honesty semantics
- ensure conflict copy is actionable
- verify loading and partial hydration behavior

---

## Implementation Guidance for Agentic Development

### Recommended coding order

1. Convert the scaffold to JavaScript-only files and stabilize the app boot path.
2. Implement fixtures, policies, and versioned mock HCM service functions.
3. Implement application route handlers on top of the shared service layer.
4. Add TanStack Query client setup and query key conventions.
5. Build employee UI with balance query and request mutation first.
6. Build manager team hydration and approval flows second.
7. Add Storybook states using plain fixtures.
8. Add integration and E2E tests for the highest-risk flows.

### Module dependencies

- `lib/mocks/mockHcmStore.js`
  must exist before `mockHcmService.js`
- `lib/mocks/mockHcmService.js`
  should be complete before route handlers
- route handlers
  should be stable before query hooks
- query hooks
  should be stable before container components
- presentational components
  can be built in parallel once prop contracts are clear

### High-risk areas

- optimistic balance projection drifting from authoritative balance math
- conflict handling when request version and balance version both change
- silent failure detection without over-reporting normal latency
- manager batch hydration partial-failure UX
- keeping Storybook fixtures aligned with route contract shapes

### Testing priorities

- first priority: request creation optimistic update and rollback
- second priority: manager approval conflict path
- third priority: silent failure suspected flow
- fourth priority: anniversary simulation impact on stale open screens
- fifth priority: batch hydration partial success and row-level retryability

### Implementation style guidance for AI agents

- prefer small shared service functions over large multi-purpose route handlers
- keep query keys centralized in one module
- keep mutation side effects inside query hooks rather than scattered across components
- build stories from plain JSON fixtures, not live route calls
- prefer the simplest path that still preserves honesty about source-of-truth reconciliation

---

## Edge Cases Checklist

- Employee has zero available balance but positive pending balance
- Employee location changes between read and submit
- Manager opens stale approval queue and another manager acts first
- Batch hydration contains duplicate employee/location pairs
- Batch payload exceeds reasonable size
- Anniversary bonus lands between form preview and submit
- User submits duplicate mutation due to double click or refresh
- Reconciliation endpoint returns newer balance but missing request record
- Upstream returns malformed data for one employee in a batch
- Browser tab regains focus after long inactivity with pending optimistic state
- Route handler timeout occurs after optimistic acceptance
- Request crosses policy boundary for half-day vs full-day increments by location

---

## Assumptions

- Authentication may be mocked for the assessment; authorization logic is still required conceptually.
- Time-off balances are represented in hours, though the contract leaves room for alternate units.
- The assessment values architectural clarity and edge-case handling more than enterprise-grade persistence.
- The mock HCM is allowed to be in-memory because the requirement explicitly asks for mock HCM endpoints implemented as Next.js route handlers.
