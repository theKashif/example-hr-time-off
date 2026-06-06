# ExampleHR Time-Off Frontend

A take-home assessment implementation for a time-off frontend that feels instant to users while remaining honest about an external HCM system being the source of truth.

## What is included

- Next.js 16 App Router application
- JavaScript-only codebase
- Employee view
- Manager view
- Mock HCM service and route handlers
- TanStack Query for optimistic updates and reconciliation
- Storybook for state exploration
- Vitest and React Testing Library for regression coverage
- Technical Requirements Document in [docs/technical-requirements.md](docs/technical-requirements.md)

## Core behaviors covered

- Real-time balance reads per employee and location
- Batch hydration for manager/team context
- Optimistic employee request submission
- Optimistic manager approval and rejection
- Reconciliation with authoritative HCM state
- Random conflicts
- Insufficient balance validation
- Invalid employee/location combinations
- Silent failures
- Anniversary bonus simulation
- Delayed responses and temporary instability simulation

## Run locally

Install dependencies:

```bash
npm install
```

Start the app:

```bash
npm run dev
```

Open:

- `http://localhost:3000`
- employee demo: `http://localhost:3000/employee/emp_alex`
- manager demo: `http://localhost:3000/manager/mgr_sam`

## Storybook

Run Storybook:

```bash
npm run storybook
```

Build Storybook:

```bash
npm run build-storybook
```

## Tests

Run the test suite:

```bash
npm run test
```

Run tests in watch mode:

```bash
npm run test:watch
```

Generate coverage:

```bash
npm run coverage
```

## Lint and build

```bash
npm run lint
npm run build
```

## Project structure

- `app/` App Router pages and mock HCM route handlers
- `components/` UI components for employee, manager, and shared states
- `lib/mocks/` in-memory datastore, factories, seed data, and HCM service logic
- `lib/hooks/` TanStack Query hooks and mutations
- `stories/` Storybook state matrix
- `tests/` unit, integration, and UI regression tests
- `docs/technical-requirements.md` architecture and implementation plan

## Architectural notes

- HCM remains the source of truth. The frontend only projects temporary optimistic state.
- Route handlers stay thin and delegate behavior to the shared mock HCM service.
- TanStack Query handles optimistic updates, rollback, invalidation, and background revalidation.
- Storybook is used as proof of state thinking, not just happy-path screenshots.

## Submission notes

- `node_modules` should not be included in the zip submission.
- `storybook-static/` is generated output and should not be included unless explicitly required.
- The repository is intentionally JavaScript-only to match the assessment instructions.
