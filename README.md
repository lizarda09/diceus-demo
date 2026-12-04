# Northstar Insurance Dashboard

An Angular dashboard and account management interface built for the Diceus test assignment.

## Tech stack

- Angular 22 standalone components
- Strict TypeScript and RxJS
- Signals for feature-scoped UI state
- json-server mock API
- Vitest unit tests
- Playwright end-to-end tests
- GitHub Actions CI

## Run locally

```bash
npm install
npm run start:api
npm start
```

Open `http://localhost:4200`. The mock API runs at `http://localhost:3001`.

## Scripts

- `npm start` - Angular development server
- `npm run start:api` - mock API
- `npm run build` - production build
- `npm run lint` - TypeScript lint
- `npm run format` - format TypeScript, Angular templates, and styles
- `npm run format:check` - check formatting without changing files
- `npm run i18n:extract` - extract translatable strings into `src/locale`
- `npm test` - unit tests
- `npm run e2e` - Playwright test

## Architecture

- `core/` contains models, services, interceptors, guards, and resolvers.
- `features/dashboard/` contains the dashboard feature.
- `features/account/` contains the account detail feature.
- Routes are lazy-loaded. Account detail is prefetched with a resolver and protected by a mock role guard.
- Dashboard filters, sorting, and pagination are synchronized with query parameters and restored on reload.

## State and data strategy

Signals are used for feature-local UI state because the screens have small, independent state scopes and do not require global synchronization. Computed signals derive filtered, sorted, paged account rows and policy totals.

The API service uses `HttpClient`. Dashboard/API requests use `shareReplay` caching where appropriate. Http requests include an interceptor-added mock bearer token and centralized error-to-toast handling. Subscriptions use `takeUntilDestroyed`.

The policy editor uses reactive forms, synchronous validation, a debounced async uniqueness validator, submit loading, optimistic updates, and rollback on API failure.

## Accessibility and responsiveness

The interface includes responsive desktop/tablet layouts, keyboard-visible focus, semantic tables and navigation, tab roles, progressbar roles, dialog semantics, labels, and icon button labels.

## Testing

Unit coverage includes app shell rendering, toast behavior, API data and caching, and role guard behavior. Playwright verifies dashboard rendering and navigation to an account.

## Deployment

The project includes a Render Blueprint in `render.yaml` that deploys the Angular app and mock API as one web service.

1. Push this repository to GitHub.
2. In Render, choose **New → Blueprint** and connect the repository.
3. Apply the Blueprint. Render builds the Angular app and serves the production files and API from the same URL.

The hosted app uses demo data from `seed.json`. The mock API writes changes to that file, but Render's free service has an ephemeral filesystem, so changes may reset after a redeploy or restart. Do not use this mock API for real customer data.

## AI tools

The implementation was assisted by Copilot. It was used to scaffold the Angular project and generate initial component, API, test, styling, and documentation structure; the architecture and code were integrated and verified in this workspace.

## Status

Implemented: dashboard, account detail, routing, resolver, role guard, mock API, HttpClient interceptor, signals, query parameter state, reactive policy form, async uniqueness validation, optimistic updates, responsive layouts, unit tests, Playwright smoke test, and CI.
